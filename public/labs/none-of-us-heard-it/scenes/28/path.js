// The way up: seven flights of 24 stairs round a square well, always climbing to the right as you face the wall. U = stairs climbed, counted through the whole house (landings are G long).
export const RISE = .35, FACE = .7, DEEP = 1.25, Z0 = .66, R = .9, PRE = .8, ARC = R * Math.PI / 2, POST = 4.1, G = PRE + ARC + POST, LEFT = -(POST + R + Z0), CX = 24 + PRE + R + Z0;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const F = [null]; { let o = [0, 0, 0]; for (let n = 1; n <= 8; n++) { const a = -(n - 1) * Math.PI / 2, X = [Math.round(Math.cos(a)), -Math.round(Math.sin(a))], Z = [Math.round(Math.sin(a)), Math.round(Math.cos(a))]; F.push({ n, a, X, Z, o: [...o], u0: (n - 1) * (24 + G) }); const f = Z0 + R + POST; o = [o[0] + CX * X[0] + f * Z[0], o[1] + 24 * RISE, o[2] + CX * X[1] + f * Z[1]]; } }
export const flight = (U) => Math.max(1, Math.min(7, Math.floor(U / (24 + G) + 1e-9) + 1));
export const top = (i) => (Math.min(23, i) + 1) * RISE;                                          // of stair i, over the foot of its flight
export function ground(U) { const f = F[flight(U)], u = U - f.u0; return f.o[1] + (u < 0 ? 0 : top(Math.floor(u + 1e-6))); }
export function noses(U) { const f = F[flight(U)], u = U - f.u0; return f.o[1] + clamp(u + .5 + (u > -.5 ? .5 * clamp(u + .5) : 0), 0, 24) * RISE; }     // the line a long thing rests on
export function local(f, x, y, z, v) { return v.set(f.o[0] + x * f.X[0] + z * f.Z[0], f.o[1] + y, f.o[2] + x * f.X[1] + z * f.Z[1]); }
export function at(U, z = 0, v) {                                                               // a place on the way, z towards us
  const f = F[flight(U)], u = U - f.u0, xs = 24 + PRE; if (f.n === 7 || u <= xs) return local(f, u, 0, Z0 + z, v); const g = F[f.n + 1];
  if (u >= xs + ARC) return local(g, u - 24 - G, -24 * RISE, Z0 + z, v); const a = (u - xs) / R; return local(f, xs + (R - z) * Math.sin(a), 0, Z0 + R - (R - z) * Math.cos(a), v);
}
