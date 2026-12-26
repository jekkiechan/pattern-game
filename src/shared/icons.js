// One glyph of the game's icon set, drawn in assets/ui/icons.svg. It takes the size and colour of the text around it.
export const icon=(name,classes='')=>`<svg class="ico ${classes}" aria-hidden="true" focusable="false"><use href="assets/ui/icons.svg#${name}"/></svg>`;
// Earned stars, then the ones still to win.
export const starRow=(won,of=3)=>`<span class="stars" role="img" aria-label="${won} of ${of} stars">${Array.from({length:of},(_,i)=>icon('star',i<won?'':'off')).join('')}</span>`;
