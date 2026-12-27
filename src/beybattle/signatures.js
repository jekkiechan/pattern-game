// The top-tier blades' own special moves: who has one, how long its cut-in runs and
// where the camera goes. Pictures only; the rules stay in engine.js. No Three.js here,
// so the banners, the Canvas view, the sounds and the 3D effects all read one table.
//
// hold     real seconds of slow-motion cut-in when the player casts it (the rival's is `rival`)
// slow     how much time the match gets during it (default .13); a move still to pay off waits for its picture
// strike   seconds into the cut-in when a hit that already happened is shown landing
// dim      how far the house lights drop, 0..1
// spirit   seconds the summoned creature stays; `face` turns it to the camera
// shots    camera keys: at (s), on self/foe/mid/centre, r = radius to keep in frame, yaw from the
//          line to the rival, pitch above the floor, y = height of the aim point
const cut = (at, on, r, yaw, pitch, y, ease) => ({at, on, r, yaw, pitch, y, ease});
export const SIGNATURES = {
 19: {key:'jaws', kinds:['wave'], hold:1.5, rival:1.1, dim:.75, spirit:1.5, strike:.72,
  shots:[cut(0, 'self', 1.5, .5, .3, .6), cut(.3, 'mid', 2.9, .75, .42, .5), cut(.72, 'foe', 2.5, 1.0, .5, .5), cut(1.5, 'foe', 3.1, 1.25, .7, .4)]},
 20: {key:'void', kinds:['wave'], hold:1.6, rival:1.15, dim:.9, spirit:1.5, strike:1,
  shots:[cut(0, 'self', 1.5, .5, .24, .6), cut(.3, 'mid', 2.9, 1.1, .22, 1), cut(.9, 'foe', 3.1, 1.35, .2, 1.5), cut(1.6, 'foe', 3.7, 1.45, .45, .7)]},
 21: {key:'orbit', kinds:['mend'], hold:2, rival:1.2, dim:.95, spirit:1.2, strike:0,
  shots:[cut(0, 'self', 1.5, .5, .22, .6), cut(.35, 'self', 3.1, .4, .1, 2.6), cut(1.4, 'self', 3.5, .25, .13, 2.9), cut(2, 'self', 2.9, .1, .62, .7)]},
 22: {key:'drive', kinds:['rush'], slow:.04, hold:1.6, rival:1.15, dim:.85, spirit:1.1, strike:0,
  shots:[cut(0, 'self', 1.4, .5, .2, .6), cut(.4, 'self', 2.5, 1.25, .2, .9), cut(1, 'mid', 2.5, 2.72, .27, .9), cut(1.6, 'mid', 3, 2.9, .4, .6)]},
 26: {key:'thorns', kinds:['counter'], hold:1.5, rival:1.1, dim:.75, spirit:1.7, face:true, strike:0,
  shots:[cut(0, 'self', 1.7, .6, .2, .5), cut(.3, 'self', 2.6, .5, .26, 1), cut(.9, 'self', 3.5, .3, .32, 1.3), cut(1.5, 'self', 3.6, .1, .8, .5)]},
 30: {key:'dragon', kinds:['drain'], hold:1.8, rival:1.2, dim:.85, spirit:1.3, strike:.85,
  shots:[cut(0, 'self', 1.5, .5, .24, .6), cut(.4, 'mid', 2.8, .9, .3, .8), cut(1, 'foe', 2.7, 1.3, .3, 1.1), cut(1.8, 'mid', 3.4, 1.45, .62, .5)]},
 31: {key:'pattern', kinds:['counter'], hold:2.2, rival:1.3, dim:1, spirit:2.5, face:true, strike:0, sigil:'⬢',
  shots:[cut(0, 'self', 1.5, .55, .2, .5), cut(.34, 'self', 1.9, .5, .16, .8), cut(1.15, 'self', 4.1, .28, .3, 2.1), cut(1.75, 'self', 4.35, .12, .34, 2.15), cut(2.2, 'self', 4.3, .02, .78, .5)]},
 32: {key:'hole', kinds:['hole'], slow:.04, hold:1.9, rival:1.25, dim:1, spirit:.95, face:true, strike:0,
  shots:[cut(0, 'self', 1.6, .5, .2, .8), cut(.34, 'self', 2.6, .7, .12, 1.7), cut(.95, 'centre', 3.5, 1.35, .13, 2), cut(1.36, 'centre', 3.9, 1.3, .3, 1.6), cut(1.9, 'centre', 5, 1.1, .85, .3)]},
};
// When a hit is shown: waves and drains land at once in the rules, but the picture winds up first.
export const strikeAt = (spec, kind) => kind === 'wave' || kind === 'drain' ? spec.strike : 0;
export const signatureOf = (blade, kind) => { const s = SIGNATURES[blade.id]; return s && (!kind || s.kinds.includes(kind)) ? s : null; };
// How grand the name card is. Ordinary blades keep the small one.
export const RANK = {MYTHICAL:1, TRANSCENDENT:2, UNKNOWN:2, GOD:3};
