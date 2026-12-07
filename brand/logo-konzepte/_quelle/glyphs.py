# Gibt Glyphenpfade (SVG, Font-Einheiten, y nach unten) + Advance + Kerning als JSON aus.
# Ersatz für opentype.js, das die instanzierten Funnel-TTFs fehlerhaft liest (NaN-Koordinaten).
# Aufruf: python3 glyphs.py <font.ttf> <text>
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font = TTFont(sys.argv[1])
txt = sys.argv[2]
cmap = font.getBestCmap()
gs = font.getGlyphSet()
names = [cmap[ord(c)] for c in txt]


def pair_kern(left, right):
    if 'GPOS' not in font:
        return 0
    gpos = font['GPOS'].table
    feats = [fr for fr in gpos.FeatureList.FeatureRecord if fr.FeatureTag == 'kern']
    lookups = sorted({i for fr in feats for i in fr.Feature.LookupListIndex})
    total = 0
    for li in lookups:
        lk = gpos.LookupList.Lookup[li]
        for st in lk.SubTable:
            if lk.LookupType == 9:
                st = st.ExtSubTable
            if getattr(st, 'LookupType', 2) != 2 and lk.LookupType not in (2, 9):
                continue
            if not hasattr(st, 'Format'):
                continue
            cov = st.Coverage.glyphs
            if left not in cov:
                continue
            if st.Format == 1:
                idx = cov.index(left)
                for pvr in st.PairSet[idx].PairValueRecord:
                    if pvr.SecondGlyph == right:
                        v = pvr.Value1
                        return getattr(v, 'XAdvance', 0) or 0
            elif st.Format == 2:
                c1 = st.ClassDef1.classDefs.get(left, 0)
                c2 = st.ClassDef2.classDefs.get(right, 0)
                rec = st.Class1Record[c1].Class2Record[c2]
                v = rec.Value1
                val = getattr(v, 'XAdvance', 0) or 0
                if val:
                    return val
                # in Format 2 gilt der erste Treffer, auch 0, sofern rechts abgedeckt
                if right in st.ClassDef2.classDefs or c2 == 0:
                    pass
    return total


out = []
for i, n in enumerate(names):
    pen = SVGPathPen(gs)
    gs[n].draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
    k = pair_kern(n, names[i + 1]) if i + 1 < len(names) else 0
    out.append({'d': pen.getCommands(), 'adv': gs[n].width, 'kern': k})
print(json.dumps({'upm': font['head'].unitsPerEm, 'glyphs': out}))
