"""Cuts the game's own display faces from Anybody (SIL OFL 1.1). Output: assets/fonts/.

Anybody is variable in weight and width. The game only needs three settings of it, so they are frozen into
small files, given game names, and their vertical metrics are set so capitals sit dead centre in a line box:
buttons and bars need no padding tricks.

  mkdir /tmp/fonts && cd /tmp/fonts && npm pack @fontsource-variable/anybody@6 @fontsource-variable/rubik@6
  (unpack each into its own folder), then:  python scripts/build-fonts.py ANYBODY_PACKAGE/files RUBIK_PACKAGE/files
Needs fonttools and brotli.
"""
import shutil, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
OUT=Path(__file__).resolve().parent.parent/'assets'/'fonts'
src,rubik=Path(sys.argv[1]),Path(sys.argv[2])
# file, family, source style, weight, width, scale: Pattern Display reads the same size as the text around it.
CUTS=[('pattern-display','Pattern Display','italic',900,76),
      ('pattern-label','Pattern Label','normal',760,80),
      ('pattern-wide','Pattern Wide','italic',900,112)]
for file,family,style,wght,wdth in CUTS:
 font=TTFont(src/f'anybody-latin-standard-{style}.woff2')
 font=instancer.instantiateVariableFont(font,{a.axisTag:{'wght':wght,'wdth':wdth}.get(a.axisTag,a.defaultValue) for a in font['fvar'].axes})
 upm,cap=font['head'].unitsPerEm,font['OS/2'].sCapHeight
 rise=round((1.2*upm+cap)/2);fall=round(1.2*upm)-rise   # rise - cap = fall: equal air above and below capitals
 # Plus and times are drawn tiny; scores and combos ("+14", "x2") need them at the size of a figure.
 glyf,hmtx,names=font['glyf'],font['hmtx'],font.getBestCmap()
 for char in '+\u00d7':
  name=names[ord(char)];g=glyf[name];xs,ys=(g.xMin+g.xMax)/2,cap*.5;mid=(g.yMin+g.yMax)/2;k=.62*cap/(g.yMax-g.yMin)
  c=g.coordinates;c.translate((-xs,-mid));c.scale((k,k));c.translate((xs*k,ys));c.toInt();g.recalcBounds(glyf)
  adv,_=hmtx[name];hmtx[name]=(round(adv*k),g.xMin)
  if 'HVAR' in font:del font['HVAR']
 hhea,os2=font['hhea'],font['OS/2']
 hhea.ascent,hhea.descent,hhea.lineGap=rise,-fall,0
 os2.sTypoAscender,os2.sTypoDescender,os2.sTypoLineGap,os2.usWinAscent,os2.usWinDescent=rise,-fall,0,max(rise,os2.usWinAscent),max(fall,os2.usWinDescent)
 for n in font['name'].names:
  if n.nameID in (1,3,4,6,16):n.string=family.replace(' ','') if n.nameID==6 else family
 if 'STAT' in font:del font['STAT']
 font.flavor='woff2';font.save(OUT/f'{file}.woff2');print(file,(OUT/f'{file}.woff2').stat().st_size,'cap',cap/upm)
shutil.copy(rubik/'rubik-latin-wght-normal.woff2',OUT/'rubik-latin.woff2')
