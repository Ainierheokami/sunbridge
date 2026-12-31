// Which virtual gamepad on the host belongs to which browser. Every page counts its gamepads from 0, so two
// pages on one stream would drive the same one, and a page that goes away would leave its own plugged in.
// The bridge gives each browser gamepad a number of its own on the host and unplugs it when the page is gone.
const MAX_GAMEPADS = 16;
const NEUTRAL = { buttons: 0, leftTrigger: 0, rightTrigger: 0, leftStickX: 0, leftStickY: 0, rightStickX: 0, rightStickY: 0 };

export class GamepadSlots {
  constructor() {
    this.slots = new Map(); // number on the host -> { owner, number, client, arrival, plugged }
  }

  // online: whether the host can be told now. Returns the events to send to it.
  route(event, client, online = true) {
    const number = event.controllerNumber & 0x0f;
    // The page id outlives a reconnected socket; without one (an older page) the socket stands for the page.
    const owner = typeof event.page === 'string' ? event.page.slice(0, 64) : client;
    let hostNumber = this.find(owner, number);
    const arrival = event.kind === 'gamepad-arrival';
    if (!arrival && !((event.activeGamepadMask ?? 1 << number) & (1 << number))) return this.unplug(hostNumber, online);
    if (hostNumber === null) hostNumber = this.allocate(owner, number);
    if (hostNumber === null) return [];
    const slot = this.slots.get(hostNumber);
    slot.client = client;
    if (arrival) slot.arrival = event;
    if (!online) return [];
    const events = [];
    // The arrival names the type and rumble: it goes first on every new host connection, also when it came
    // from the page before that connection was up.
    if ((arrival || !slot.plugged) && slot.arrival) events.push({ ...slot.arrival, controllerNumber: hostNumber });
    slot.plugged = true;
    if (!arrival) events.push({ ...event, controllerNumber: hostNumber, activeGamepadMask: this.mask() });
    return events;
  }

  // The browser's socket is gone: let go of everything it held. A page that comes back in time carries on with
  // the same gamepad (games pause or renumber when one is unplugged); otherwise drop() unplugs it.
  rest(client, online = true) {
    return !online ? [] : this.of(client).filter(([, slot]) => slot.plugged)
      .map(([hostNumber]) => ({ kind: 'gamepad', controllerNumber: hostNumber, activeGamepadMask: this.mask(), ...NEUTRAL }));
  }

  drop(client, online = true) {
    return this.of(client).flatMap(([hostNumber]) => this.unplug(hostNumber, online));
  }

  of(client) {
    return [...this.slots].filter(([, slot]) => slot.client === client);
  }

  // A new connection to the host starts without gamepads.
  reset() {
    for (const slot of this.slots.values()) slot.plugged = false;
  }

  // Rumble: { client, number } the host's gamepad stands for.
  target(hostNumber) {
    const slot = this.slots.get(hostNumber);
    return slot ? { client: slot.client, number: slot.number } : null;
  }

  find(owner, number) {
    for (const [hostNumber, slot] of this.slots) if (slot.owner === owner && slot.number === number) return hostNumber;
    return null;
  }

  allocate(owner, number) {
    for (let hostNumber = 0; hostNumber < MAX_GAMEPADS; hostNumber += 1) {
      if (this.slots.has(hostNumber)) continue;
      this.slots.set(hostNumber, { owner, number, client: null, arrival: null, plugged: false });
      return hostNumber;
    }
    return null;
  }

  unplug(hostNumber, online) {
    const slot = this.slots.get(hostNumber);
    if (!slot) return [];
    this.slots.delete(hostNumber);
    return online && slot.plugged ? [{ kind: 'gamepad', controllerNumber: hostNumber, activeGamepadMask: this.mask(), ...NEUTRAL }] : [];
  }

  mask() {
    let mask = 0;
    for (const [hostNumber, slot] of this.slots) if (slot.plugged) mask |= 1 << hostNumber;
    return mask;
  }
}
