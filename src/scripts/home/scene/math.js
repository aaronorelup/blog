// The little algebra the scene needs: 4x4 matrices (column major, as WebGL takes them) and the curve the camera walks.
export function perspective(out, fov, aspect, near, far) {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  out.fill(0);
  out[0] = f / aspect; out[5] = f; out[10] = (far + near) / (near - far); out[11] = -1; out[14] = (2 * far * near) / (near - far);
  return out;
}

// A light's view for its shadow map: everything slid along the light (dir points at it) onto the wall z = at[2], w and h
// either side of at. What runs along x or y in the world, as the house's posts and rails do, then runs along the
// map's own rows, so the edge of a window's light on the floor has no steps in it.
export function slant(out, dir, at, w, h, deep) {
  const x = dir[0] / dir[2], y = dir[1] / dir[2];
  out.fill(0);
  out[0] = 1 / w; out[8] = -x / w; out[12] = (at[2] * x - at[0]) / w;
  out[5] = 1 / h; out[9] = -y / h; out[13] = (at[2] * y - at[1]) / h;
  for (let k = 0; k < 3; k++) out[k * 4 + 2] = -dir[k] / deep;
  out[14] = (dir[0] * at[0] + dir[1] * at[1] + dir[2] * at[2]) / deep; out[15] = 1;
  return out;
}

const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// The view from eye toward at, y up.
export function lookAt(out, eye, at) {
  const z = unit([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
  for (let i = 0; i < 3; i++) {
    out[i * 4] = x[i]; out[i * 4 + 1] = y[i]; out[i * 4 + 2] = z[i]; out[i * 4 + 3] = 0;
  }
  [x, y, z].forEach((a, i) => { out[12 + i] = -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]); });
  out[15] = 1;
  return out;
}

export function multiply(out, a, b) {
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return out;
}

// A Catmull-Rom curve through the points, tension 0.4, its ends carried on past the first and the last: at(u, out), u
// from 0 to 1 over the whole of it, each point an equal share.
export function curve(points) {
  const n = points.length - 1, end = (a, b) => a.map((v, k) => 2 * v - b[k]);
  const P = [end(points[0], points[1]), ...points, end(points[n], points[n - 1])];
  return (u, out) => {
    const x = Math.max(0, Math.min(1, u)) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
    for (let k = 0; k < 3; k++) {
      const p0 = P[i][k], p1 = P[i + 1][k], p2 = P[i + 2][k], p3 = P[i + 3][k], a = 0.4 * (p2 - p0), b = 0.4 * (p3 - p1);
      out[k] = p1 + a * t + (-3 * p1 + 3 * p2 - 2 * a - b) * t * t + (2 * p1 - 2 * p2 + a + b) * t * t * t;
    }
    return out;
  };
}
