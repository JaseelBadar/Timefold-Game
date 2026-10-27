// Platform base only. Unit tests execute the real Room handlers with counted
// storage and a virtual clock; Playwright separately covers real workerd sockets.
export class DurableObject {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }
}
