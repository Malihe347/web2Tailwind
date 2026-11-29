# Portfolio photographs

Every service category has its own collection here — the galleries never share
or borrow images between categories.

```
src/assets/portfolio/
  nails/     french-nails.jpg  gel-polish.jpg  nail-extensions.jpg  nail-art.jpg
             chrome-nails.jpg  natural-nails.jpg  minimal-nails.jpg  fantasy-nails.jpg
  lashes/    spiky-lashes.jpg  volume-lashes.jpg  mega-volume-lashes.jpg
             doll-eye-lashes.jpg  classic-lashes.jpg  cat-eye-lashes.jpg  natural-lashes.jpg
  hair/      classic-updo.jpg  european-updo.jpg  open-updo.jpg  closed-updo.jpg
             bridal-updo.jpg  blowout.jpg  curls-waves.jpg  party-hairstyle.jpg
  makeup/    light-makeup.jpg  smoky-makeup.jpg  bridal-makeup.jpg  party-makeup.jpg
             natural-makeup.jpg  glam-makeup.jpg
  haircut/   layered-cut.jpg  bob-cut.jpg  pixie-cut.jpg  bangs-cut.jpg
             long-layered.jpg  modern-cut.jpg
```

Drop a photograph in the matching folder using the file name above (`.jpg`,
`.jpeg`, `.png` or `.webp` all work). The matching Persian title and its place in
the category order are declared in `src/data/portfolio.ts`; a style with no file
is skipped, so a gallery grows one upload at a time and never shows a broken or
placeholder image.

Use the original high-resolution photograph (at least 1600 px on the long edge)
so the large gallery frame stays sharp; thumbnails are rendered from the same
file with `object-cover`, never enlarged from a smaller crop.
