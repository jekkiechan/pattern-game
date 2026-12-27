// Two shortcuts inside three.js's own lighting code. Neither changes the picture; both skip work
// that would come to nothing. Import this before any material compiles.
import * as T from 'three';

const swap = (chunk, from, to) => {
 const was = T.ShaderChunk[chunk], now = was.replace(from, to);
 if (now === was) throw new Error('three.js changed: '+chunk);   // an upgrade must not drop this quietly
 T.ShaderChunk[chunk] = now;
};
// 1. Flash lights are always in the scene, so nothing recompiles mid-fight, but they are dark
// nearly all the time. A dark or distant light is skipped instead of shading every pixel black.
swap('lights_fragment_begin', 'getPointLightInfo( pointLight, geometryPosition, directLight );', 'if ( pointLight.color != vec3( 0.0 ) ) { getPointLightInfo( pointLight, geometryPosition, directLight ); if ( directLight.visible ) {');
const direct = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
swap('lights_fragment_begin', direct, direct+' } }');   // the first call is the point lights' own
// 2. Soft shadows look up 16 neighbours. When the corners and the middle agree there is no edge to soften.
swap('shadowmap_pars_fragment', /(uv -= f \* texelSize;\s*)shadow = \(/, `$1shadow = 0.2 * ( texture2DCompare( shadowMap, uv, shadowCoord.z ) + texture2DCompare( shadowMap, uv - texelSize, shadowCoord.z ) + texture2DCompare( shadowMap, uv + 2.0 * texelSize, shadowCoord.z ) +
  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ) );
 if ( shadow > 0.01 && shadow < 0.99 ) shadow = (`);
