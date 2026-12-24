// What the scene draws with and older browsers lack: a canvas's rounded rectangle (Safari before 16, Chrome before 99).
const proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
if (proto && !proto.roundRect) {
  proto.roundRect = function roundRect(x, y, w, h, radius = 0) {
    const r = Math.min(Array.isArray(radius) ? radius[0] : radius, w / 2, h / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
}
