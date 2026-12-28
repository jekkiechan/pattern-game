// Echo: the trainer's own drawing with the colour drained out, eyes that glow and a scarf that hangs dead still.
import {LOOK as BASE, draw as trainer} from './trainer.js';
export const LOOK = {...BASE, pose:'still', ghost:1,
 skin:{base:'#cfc4f6', hi:'#ece6ff', shade:'#9c8bdc', deep:'#7562c0', warm:'#b7a8ea', blush:'#8a6fe0'},
 hair:{deep:'#1c1250', shade:'#33247c', base:'#4a39a6', lift:'#6f5dd0', sheen:'#cfc6ff', line:'#160c44'},
 line:{lash:'#24135e', lid:'#7a66c8', skin:'#4a3798', soft:'#7f6cc8', lip:'#4a3798', mouth:'#2a1766', out:'#24135e'},
 shirt:['#5b49b0', '#7f6cd6', '#a493f0', '#3f2f90', '#22145c'], white:['#a99be0', '#e4deff', '#ffffff', '#8f80d0', '#2c1c6c'], black:['#1d1352', '#33247c', '#5a48b0', '#160c44', '#130a3a'],
 scarf:['#8f7fdc', '#c3b7fa', '#eee9ff', '#6f5cc4', '#33227c'], belt:['#2c1c6c', '#6a57c4'], gold:['#8f7fdc', '#d9ceff', '#ffffff'], goldLine:'#24135e', badge:['#8f7fdc', '#d9ceff', '#ffffff', '#24135e', '#33247c'], clog:['#6a57c4', '#9a88e0', '#cfc4f6', '#4a3798', '#24135e'], cuff:'#5a48b0', gem:['#d9ceff', '#ffffff'], rim:'#f4fbff', kick:'#b9a8ff', brow:{w:17, c:'#2b1b70', hi:'#6a57c4', halo:'#ab9be6', lift:24}};
LOOK.moods = {calm:{mouth:'flat', blush:0, open:.96, bi:3, bo:-2}};
export const draw = (P, look, m, o) => { const d = trainer(P, look, {...m, blush:0}, o); d.aura = P.glow(450, 420, 420, 440, '#8f74ff', .5); return d; };
// On the island its scarf ends hang straight down its back, whatever the wind does.
LOOK.figure = {...BASE.figure, tails:BASE.figure.tails.map((o, i) => ({...o, from:[i ? 30 : -34, 730, -112], dir:[0, -1, -.06], length:i ? 230 : 330, swing:0, droop:0}))};
