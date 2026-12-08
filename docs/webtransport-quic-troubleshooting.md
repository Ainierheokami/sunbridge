# Sunbridge WebTransport / HTTP/3 与移动端串流排坑留档

本文档记录在 Windows + Nginx 反向代理 + 公网 NAT 环境下打通 WebTransport（QUIC UDP）及修复移动端画面适配过程中遇到的典型问题、根因与解决方案，供后续维护与排障参考。

## 1. 整体端口与流量拓扑

在浏览器通过 HTTPS 反向代理访问、且公网仅映射特定 UDP 端口范围（如 `20000~30000`）时，建议采用**控制面走反向代理、媒体面走独立 UDP 端口直连**的分离架构：

```mermaid
flowchart LR
    Browser["浏览器客户端"] -->|"HTTPS / WSS (443 TCP)"| Nginx["Nginx 反向代理"]
    Nginx -->|"HTTPS / WS (8091 TCP)"| Sunbridge["Sunbridge (server.mjs)"]
    Browser -->|"WebTransport / QUIC (20892 UDP)"| Sunbridge
    Browser -->|"WebRTC (20891 UDP)"| Sunbridge
```

- 网页、登录、WS 控制面走 `443 -> 8091`。
- WebTransport 媒体通道通过 `entrypoints[0].http3.mediaPort` 独立拆分为 `20892`（UDP）。
- `setSecurityHeaders` 必须将 `https://<host>:<mediaPort>` 加入 CSP `connect-src`，否则浏览器拒绝建连。

---

## 2. 已排查并解决的核心问题清单

### 坑 1：Chromium / Edge 连接 `@moq/web-transport` 报 `Opening handshake failed.`（`quic_wire_error: 0`）

- **现象**：浏览器已成功完成 QUIC + TLS 握手并发送 `CONNECT` 请求，但服务端立即发送 `CONNECTION_CLOSE (Application, quic_wire_error: 0)`，Rust 侧几乎无明显 JS 报错。
- **根因**：`@moq/web-transport@0.1.6` 内置原生模块存在两处与新版 Chromium/Edge 不兼容的问题：
  1. `web-transport-proto` 的 `Settings::supports_webtransport` 强制校验已弃用的 `SETTINGS_WEBTRANSPORT_ENABLE_DEPRECATED`，而新版 Chromium 仅发送标准 `SETTINGS_ENABLE_CONNECT_PROTOCOL = 1`。
  2. `web-transport-quinn` 在等待 HTTP/3 `CONTROL` 单向流时，遇到浏览器先行发送的 QPACK 单向流未循环跳过，导致控制流协商失败。
- **修复**：
  - 修改 `moq-dev/web-transport` 源码放宽 `supports_webtransport` 判断并循环跳过非 `CONTROL` 单向流，使用 Rust (`rustc 1.100.1`) 编译 Release 产物并归档至 `app/vendor/web-transport.win32-x64-msvc.node`。
  - 在 `app/package.json` 中配置 `postinstall` 脚本：在 `win32-x64` 下执行 `npm install` 后自动将 `app/vendor/web-transport.win32-x64-msvc.node` 覆盖到 `node_modules/@moq/web-transport/`，防止重装依赖后丢失补丁。

---

### 坑 2：WebTransport 会话建立后每 7.5 秒重连且无画面传输

- **现象**：日志持续打印 `WebTransport 媒体会话已建立`，但每隔约 7.5 秒前端超时重连（并伴随一次旧 ticket 导致的 `WebTransport ticket 无效或会话未激活`），页面无视频帧输出。
- **根因**：`server.mjs` 中的 `QuicMediaGatewayClient` 混用了 `@currentspace/http3`（EventEmitter / Web Streams）与 `@moq/web-transport`（`NapiSession`）的接口：
  1. `NapiSession.sendDatagram(buf)` 返回 `void`（`undefined`），原代码 `return this.quicSession.sendDatagram(body)` 导致上层 `!this.sendDatagram(...)` 恒为 `true`，刚发送首包媒体数据即触发 `this.cleanup()` 自断开。
  2. `NapiSession` 不提供 `.on('datagram', ...)` 和 `.closed.then`，必须主动循环调用 `await session.recvDatagram()` 与 `session.closed()`；未读取导致服务端收不到 `subscribe` 与 `ping` 心跳，7.5 秒后触发前端心跳超时。
- **修复**：在 `QuicMediaGatewayClient` 中新增 `pumpDatagrams()` 异步接收循环、兼容 `typeof session.closed === 'function'`，并在 `sendDatagram()` 调用成功时显式返回 `true`。

---

### 坑 3：修改访问设置时提示 `0.0.0.0:20892：端口 20892 已被其他程序占用`

- **现象**：WebTransport 独立媒体端口启用后，在网页“访问设置”保存配置时被自检拦截。
- **根因**：`portAvailable()` 仅排除了 `http3Port` 自身，未放行处于 `listening` 状态的独立 `state.http3.mediaPort`。
- **修复**：在 `server.mjs` 的 `portAvailable()` 中放行正在由当前 Sunbridge 实例监听的 `state.http3.mediaPort`，同时在 `netconfig.mjs` 允许 `http3MediaPort` 独立于 `http3Port` 配置。

---

### 坑 4：代理软件（Clash / 系统代理）导致 QUIC / WebTransport 握手失败

- **现象**：关闭代理后立即通畅；开启代理时即使在 Clash 分流规则中配置了 `DomainSuffix(cn) -> DIRECT`，浏览器依然报 `Opening handshake failed.`，且代理日志中只有 `:443` TCP 记录、完全看不到 `:20892`。
- **根因**：
  - **系统代理模式**：分流规则里的 `DIRECT` 是“浏览器先发给本地 HTTP 代理端口（如 `127.0.0.1:10809`），再由代理内核直连”。但标准 HTTP 代理不支持转发 QUIC/UDP 流量，浏览器在连接本地代理阶段即报 `net::ERR_TUNNEL_CONNECTION_FAILED (-111)`，请求根本进不到分流规则。
  - **TUN 模式**：Windows 下 Mihomo 默认 `tun.stack: mixed` 或部分订阅内置“屏蔽 QUIC（`REJECT udp 443`）”规则容易导致 Chromium QUIC 断流。
- **建议配置**：
  - **系统代理模式**：必须将 `*.heokami.cn`（或目标域名）加入代理客户端的**系统代理忽略/绕过列表（Bypass / ProxyOverride）**，让浏览器直接走本地网卡发送 UDP。
  - **TUN 模式**：确保没有全局拦截 UDP 的规则，顶部放行 `DOMAIN-SUFFIX,heokami.cn,DIRECT`，并将 Windows `tun.stack` 设为 `system`。

---

### 坑 5：Docker Desktop (WSL2) 中 Nginx 启用 HTTP/3 报错 `EINVAL`

- **现象**：Linux 容器在 Docker Desktop WSL2 环境中直接监听 `443` UDP 提供 HTTP/3 时，经 `lo` 回环转发可能遇到 `IP_PKTINFO` `EINVAL` 错误。
- **排查备注**：若需 Nginx 自身启用 HTTP/3，可通过同网络命名空间 sidecar（`iptables -t nat` 做 `OUTPUT DNAT` + `POSTROUTING SNAT` 避开 `lo`）解决；Sunbridge 本身采用独立 `20892` UDP 直连媒体端口，不依赖 Nginx 转发 QUIC。

---

### 坑 6：手机端串流画面过小、无法拉伸适配全屏

- **现象**：手机竖屏或超宽横屏下观看电脑分辨率（或“保持原主机配置”）时，画面周围留有大面积黑边、显得很小。
- **根因**：`.stream-video-canvas` 固定使用 `object-fit: contain`，且缺少界面切换开关；同时 `input.js` 的 `videoPoint()` 坐标映射写死了 `contain` 计算。
- **修复**：
  - 在 `styles.css`、`touchbar.js`、`app.js`、`i18n.js` 中增加 **画面适配** 三模式切换：**适应（`contain`）/ 拉伸（`fill`）/ 铺满（`cover`）**，并在 `localStorage` 中持久化（`sunbridge.setting.video-fit`）。
  - 在 `input.js` 中抽取 `videoMetrics()`，依据当前实际的 `objectFit` 值动态计算 `scaleX` / `scaleY`，确保拉伸或裁剪铺满后触屏点击与指针移动坐标依然准确。
