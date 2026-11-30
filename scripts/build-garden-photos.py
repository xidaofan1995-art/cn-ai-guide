"""Extract flower heads from two CC0 botanical photographs and compose lightweight transparent assets."""
from pathlib import Path
from urllib.request import Request,urlopen
from io import BytesIO
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
import math

OUT=Path("docs/public/images/garden-flowers")
OUT.mkdir(parents=True,exist_ok=True)
DAISY="https://upload.wikimedia.org/wikipedia/commons/e/e0/20130413Bellis_perennis.jpg"
COSMOS="https://upload.wikimedia.org/wikipedia/commons/f/f8/Cosmos_sulphureus_%284%29.jpg"
def load(url):
    with urlopen(Request(url,headers={"User-Agent":"SimonAI-GardenAssets/1.0 (https://simonai.pages.dev/about/)"}),timeout=45) as response:
        data=response.read(12_000_000)
    image=ImageOps.exif_transpose(Image.open(BytesIO(data))).convert("RGB")
    return image.resize((1000,750),Image.Resampling.LANCZOS)

def clamp(v): return max(0,min(1,v))
def head(image,box,center,kind):
    crop=image.crop(box).convert("RGBA")
    w,h=crop.size
    cx,cy=center[0]-box[0],center[1]-box[1]
    pix=crop.load()
    for y in range(h):
        for x in range(w):
            r,g,b,_=pix[x,y]
            hi=max(r,g,b);lo=min(r,g,b)
            dist=math.hypot((x-cx)/(w*.53),(y-cy)/(h*.54))
            edge=clamp((1.03-dist)/.16)
            white=clamp((hi-123)/52)*clamp((55-(hi-lo))/27)
            yellow=clamp((r-g*.91)/22)*clamp((g-b-18)/42)*clamp((r-90)/55)
            notgreen=clamp((r-g+11)/19)
            central=clamp((.32-dist)/.15)
            alpha=max(white*notgreen,yellow,central*.94) if kind=="daisy" else max(yellow,central*.94)
            # Lift the flowers' natural tones very slightly, preserving texture.
            pix[x,y]=(round(r*.92+20),round(g*.92+20),round(b*.92+20),round(255*alpha*edge))
    return crop

daisy=load(DAISY)
cosmos=load(COSMOS)
heads=[
    head(daisy,(398,374,552,530),(477,452),"daisy"),
    head(daisy,(242,230,367,333),(302,283),"daisy"),
    head(daisy,(510,187,623,266),(570,227),"daisy"),
    head(daisy,(710,228,818,307),(763,259),"daisy"),
    head(daisy,(125,274,262,374),(194,319),"daisy"),
    head(daisy,(183,444,286,536),(228,491),"daisy"),
]
yellow=head(cosmos,(275,95,854,648),(565,338),"cosmos")
def compose(name,items):
    canvas=Image.new("RGBA",(480,340))
    for item,x,y,w,angle in items:
        h=round(w*item.height/item.width)
        layer=item.resize((w,h),Image.Resampling.LANCZOS).rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
        canvas.alpha_composite(layer,(x-layer.width//2,y-layer.height//2))
    # Delicate edge shading keeps white petals visible even on white page backgrounds.
    shadow=Image.new("RGBA",canvas.size,(117,143,106,0))
    shadow.putalpha(canvas.getchannel("A").filter(ImageFilter.GaussianBlur(2.2)).point(lambda a:round(a*.13)))
    shadow.alpha_composite(canvas)
    target=OUT/(name+".webp")
    shadow.save(target,"WEBP",quality=84,method=6,exact=True)
    assert 1000<target.stat().st_size<120_000,(name,target.stat().st_size)
    print(name,target.stat().st_size)

compose("daisy-cluster",[(heads[2],286,94,126,-15),(heads[4],383,96,152,8),(heads[1],437,202,164,-8),(heads[0],321,221,182,3),(heads[3],233,238,101,16)])
compose("daisy-meadow",[(heads[3],216,102,112,10),(heads[1],352,72,136,-12),(heads[4],430,151,160,17),(heads[0],329,216,166,-8),(heads[5],244,263,124,14)])
compose("daisy-cosmos",[(heads[2],275,89,111,14),(yellow,399,98,153,-11),(heads[4],432,222,155,10),(heads[0],303,212,168,-5),(heads[3],230,258,92,15)])

(OUT/"SOURCES.md").write_text("""# Photographic floral decorations

All flower heads are extracted from CC0 photographs, composited, feathered and resized; they are locally hosted transparent WebP assets. No image hotlinking.

- White daisy (Bellis perennis): AnRo0002, [20130413Bellis perennis.jpg](https://commons.wikimedia.org/wiki/File:20130413Bellis_perennis.jpg), CC0 1.0.
- Yellow cosmos (Cosmos sulphureus): Dinkum, [Cosmos sulphureus (4).jpg](https://commons.wikimedia.org/wiki/File:Cosmos_sulphureus_(4).jpg), CC0 1.0.
- License: https://creativecommons.org/publicdomain/zero/1.0/
- Derivatives: floral head extraction and transparent cluster compositions for the garden website.
""",encoding="utf-8")
