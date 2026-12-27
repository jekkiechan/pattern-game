// The same answer on every device. Browsers may round Math.sin, exp, hypot and friends
// differently, and a battle between two devices only stays one battle while both compute
// identical numbers. Plus, minus, times, divide and square root are exact everywhere, so
// the engine uses these versions, built from nothing else.
const HALF_PI_HI = 1.5707963267341256, HALF_PI_LO = 6.077100506506192e-11;   // their sum is a quarter turn, with bits to spare
const LN2_HI = .6931471803691238, LN2_LO = 1.9082149292705877e-10;

export const hypot = (a, b) => Math.sqrt(a*a+b*b);

const sine = r => { const z = r*r; return r+r*z*(-1.66666666666666324348e-1+z*(8.33333333332248946124e-3+z*(-1.98412698298579493134e-4+z*(2.75573137070700676789e-6+z*(-2.50507602534068634195e-8+z*1.58969099521155010221e-10))))); };
const cosine = r => { const z = r*r; return 1-z/2+z*z*(4.16666666666666019037e-2+z*(-1.38888888888741095749e-3+z*(2.48015872894767294178e-5+z*(-2.75573143513906633035e-7+z*(2.08757232129817482790e-9-z*1.13596475577881948265e-11))))); };
// q = 0 for sine; a cosine is a sine a quarter turn on.
function wave(x, q) {
 const n = Math.round(x/(HALF_PI_HI+HALF_PI_LO)), r = x-n*HALF_PI_HI-n*HALF_PI_LO, k = ((n+q)%4+4)%4;
 return k === 0 ? sine(r) : k === 1 ? cosine(r) : k === 2 ? -sine(r) : -cosine(r);
}
export const sin = x => wave(x, 0);
export const cos = x => wave(x, 1);

const ATAN = [3.33333333333329318027e-1, -1.99999999998764832476e-1, 1.42857142725034663711e-1, -1.11111104054623557880e-1, 9.09088713343650656196e-2, -7.69187620504482999495e-2, 6.66107313738753120669e-2, -5.83357013379057348645e-2, 4.97687799461593236017e-2, -3.65315727442169155270e-2, 1.62858201153657823623e-2];
function arc(t) {   // 0 to 1
 if (t > .4375) return Math.PI/4+arc0((t-1)/(t+1));
 return arc0(t);
}
function arc0(t) { const z = t*t; let s = 0; for (let i = 10; i >= 0; i--) s = s*z+ATAN[i]; return t-t*z*s; }
export function atan2(y, x) {
 const ax = Math.abs(x), ay = Math.abs(y); if (ax === 0 && ay === 0) return 0;
 let a = ay > ax ? Math.PI/2-arc(ax/ay) : arc(ay/ax);
 if (x < 0) a = Math.PI-a;
 return y < 0 ? -a : a;
}
export function exp(x) {
 const n = Math.round(x/LN2_HI), r = x-n*LN2_HI-n*LN2_LO; let s = 1;
 for (let i = 14; i > 0; i--) s = 1+s*r/i;
 for (let i = Math.abs(n); i > 0; i--) s = n > 0 ? s*2 : s/2;
 return s;
}
