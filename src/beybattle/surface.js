// The stadium bowl. Simulation stays on the x/z plane; every visual (blades,
// sparks, shockwaves, floor mesh, steering ray) places itself on this surface.
export const ARENA_R = 5.7;      // widest playable radius used by the engine
export const LIP_R = 6.05;       // where the dish meets its raised rim
const A = .018, B = .00042;
export const surfaceY = r => A*r*r + B*r*r*r*r;
export const surfaceSlope = r => 2*A*r + 4*B*r*r*r;   // dy/dr
// Unit normal of the bowl at x/z, written into any {x,y,z} target.
export function surfaceNormal(x, z, out) {
 const r = Math.hypot(x, z), s = surfaceSlope(r), n = 1/Math.hypot(1, s), k = r > 1e-6 ? -s*n/r : 0;
 out.x = x*k; out.y = n; out.z = z*k;
 return out;
}
// The same curve for vertex shaders: float bowlY(float r)
export const SURFACE_GLSL = `float bowlY(float r){float q=r*r;return ${A.toFixed(5)}*q+${B.toFixed(5)}*q*q;}`;
