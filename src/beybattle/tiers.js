// Tier insignia and frames as markup. Every tier has its own shape, so colour is never the
// only clue: a bar, one to three chevrons, a pinned chevron, gems, a broken ring, a road in a shield, a crown.
import {ROSTER,ROLES,BLADE_TIERS,STAT_NAMES,THE_PATTERN,bladeStats,factNumber,moveFacts,moveTime,tierRank} from './roster.js';
const chevron=y=>`<path d="M12 ${y} 21 ${y+5.4}v3.8L12 ${y+3.8} 3 ${y+9.2}V${y+5.4}z"/>`;
const wing=(s,d)=>`<path d="${d}"${s<0?' transform="matrix(-1 0 0 1 24 0)"':''}/>`;
const wings=d=>wing(1,d)+wing(-1,d);
const SHAPES={
 NOVICE:'<path d="M4 13.5 7 10h13l-3 3.5z"/>',
 APPRENTICE:chevron(7),
 ADVANCED:chevron(3.5)+chevron(10.5),
 ELITE:chevron(.5)+chevron(7)+chevron(13.5),
 CHAMPION:'<path d="M12 .5 15.5 4.5 12 8.5 8.5 4.5z"/>'+chevron(7.5)+chevron(14),
 LEGENDARY:'<path d="M6.5 3h11L23 9.5 12 22 1 9.5z"/><path d="M8.5 5.5 6 9.5h12l-2.5-4z" fill="#fff" fill-opacity=".55"/>',
 MYTHICAL:'<path d="M12 3 17 10 12 22 7 10z"/>'+wings('M16.8 7.5 24 3l-2.5 8-4.5 3.5z')+'<path d="M12 5.5 14.5 10h-5z" fill="#fff" fill-opacity=".6"/>',
 TRANSCENDENT:'<path d="M12 6 16 12 12 23 8 12z"/>'+wings('M15.8 9 24 4l-1.5 6-5 3.5z')+wings('M17 15l6-2.5-2.5 5-5 2z')+'<path d="M12 .5c3.6 0 6 .9 6 2.1S15.6 4.7 12 4.7 6 3.8 6 2.6 8.4.5 12 .5zm0 1.300c-2.3 0-3.9.4-3.9.8s1.6.8 3.9.8 3.9-.4 3.9-.8-1.6-.8-3.9-.8z" fill-rule="evenodd"/>',
 // A road running to the horizon, inside a shield that nothing gets through.
 IMMORTAL:'<path d="M12 .5 22.5 4v8.5c0 5.300-4.200 8.800-10.500 11-6.300-2.200-10.500-5.700-10.500-11V4zM10.300 5 6.200 17.500c1.500 1.200 3.400 2.200 5.800 3.200 2.400-1 4.300-2 5.800-3.200L13.700 5z" fill-rule="evenodd"/><path d="M11.500 6h1l.3 3h-1.600zM11 10.800h2l.4 3.200h-2.800zM10.400 15.800h3.200l.3 3.200c-.6.300-1.200.500-1.900.800-.7-.3-1.300-.5-1.900-.8z"/>',
 UNKNOWN:'<path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zm0 2.6a5.9 5.9 0 1 0 0 11.8 5.9 5.9 0 0 0 0-11.8z" fill-rule="evenodd"/><path d="M0 15.5C6 18.5 17 15 24 7.5 19 16.5 7 21.5 0 15.5z"/>',
 GOD:'<path d="M3.5 17.5 1 6l6 4.5L12 2l5 8.5L23 6l-2.5 11.5zM3.8 19.300h16.4v3H3.8z"/>'
};
export const tierClass=tier=>'t-'+tier.toLowerCase();
export const tierMark=tier=>`<svg class="tier-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${SHAPES[tier]}</svg>`;
export const tierName=tier=>BLADE_TIERS[tier].label+' tier';
export const tierPlate=(tier,classes='')=>`<span class="tier-plate ${tierClass(tier)} ${classes}">${tierMark(tier)}<b>${BLADE_TIERS[tier].label}<i> tier</i></b></span>`;
const ROLE_SHAPES={
 attack:'<path d="M20.5 2 22 3.5 12.8 14.3 9.7 11.200zM8.5 12.5l3 3-1.7 1.7 1 1-1.6 1.6-2.3-2.300L3.5 21 2 19.5l3.5-3.4-2.3-2.3 1.6-1.6 1 1z"/>',
 defense:'<path d="M12 1.5 21 5v6.5c0 5.5-3.8 9-9 11-5.2-2-9-5.5-9-11V5z"/>',
 stamina:'<path d="M12 2a10 10 0 1 1-9.3 6.300l2.9 1.1A6.9 6.9 0 1 0 12 5.1V9L5.5 4.5 12 0z"/>',
 balance:'<path d="M12 1 23 12 12 23 1 12zM12 5.200V18.8L18.8 12z" fill-rule="evenodd"/>'
};
export const roleMark=role=>`<svg class="role-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${ROLE_SHAPES[role]}</svg>`;
// The top six tiers bring their spirit onto the card; assets/spirits is rendered from the live 3D ones.
export const spiritArt=id=>tierRank(ROSTER[id].tier)>=6?`assets/spirits/${id}.webp`:'';
export const bladeArt=id=>`assets/blades/${id}.webp`;
// Ten-step bars. Ticks above the blade's own role are drawn as a glowing bonus: that is
// THE PATTERN's edge, in the open.
export function statBars(cfg){
 const normal=bladeStats({role:cfg.role});
 return bladeStats(cfg).map((n,i)=>`<div class="stat-bar" role="img" aria-label="${STAT_NAMES[i]} ${n} out of 10"><span>${STAT_NAMES[i]}</span><i style="--n:${n};--base:${Math.min(n,normal[i])}"><b></b><u></u></i><em>${n}</em></div>`).join('');
}
// A special in two or three chips, each in its stat's mark and colour: a sword takes spin, a shield blocks, a loop heals.
export function moveChips(cfg){
 const time=moveTime(cfg.special),facts=moveFacts(cfg);
 return facts.map(f=>`<span class="move-chip" style="--rc:${ROLES[f.stat].color}">${roleMark(f.stat)}${f.word}${f.n===undefined?'':` <b>${factNumber(f)}</b>`}${time&&f.kind==='block'?` for ${time}s`:''}</span>`).join('');
}
export const isStrongest=id=>id===THE_PATTERN;
// A blade picture in its tier's frame. Used by cards, the home rail, the league map and brackets.
export const framed=(id,classes='')=>`<span class="tier-frame ${tierClass(ROSTER[id].tier)} ${classes}"><span class="tier-face">${spiritArt(id)?`<img class="spirit" src="${spiritArt(id)}" alt="" loading="lazy" decoding="async">`:''}<img class="blade" src="${bladeArt(id)}" alt="" loading="lazy" decoding="async"></span></span>`;
