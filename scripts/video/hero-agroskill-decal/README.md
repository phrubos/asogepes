# Hero video: Agroskill decal instead of the dealer name

2026-11-23, expert review item 1. The home hero films showed the former dealer's name ("Agrar Landtechnik")
on the rotor hood; it is removed and an Agroskill decal sits on the hood next to "38SX" (desktop) and on the
plain hood stretch at 3.3–6.9 s (mobile). Classic compositing (OpenCV), no generative video: every pixel
outside the decal/removal area is the original footage.

The sources are the **pre-edit** films (`git show b17926a:public/videos/hero_background_optimized.mp4` etc.),
not the files now in `public/videos`. Run from a work folder holding the source and these scripts (`py`):

Desktop (`hero_background_optimized.mp4`, 1920×1080, 451 frames)
1. `plate.py` – reference frame 96 → `ref96.png`, letter mask `plate_mask.png`, inpainted `plate_telea.png`
2. `track.py <src> 96 desk_H.json` → `direct.py <src> 96 desk_H.json desk_D.json` → `chain.py <src> desk_D.json desk_F.json 180`
   (direct template match for frames 0–180, then optical-flow chaining as the camera closes in; `desk_F.json` is kept)
3. `composite.py out.mp4` – per frame: unwarp to the reference plane, inpaint the letters, warp back; add the decal
   (`public/images/partners/agroskill.png`, 52 px high, shaded by the hood, dirt showing through)
4. two-pass x264 at 5600k; poster = frame 58, rows 0–999, JPEG q72 → `public/images/hero-poster-frame.jpg`

Mobile (`hero_mobile.mp4`, 720×1280, 246 frames)
1. `mtrack.py` → `mob_H.json` (frame 120 reference)
2. `mcomposite.py out.mp4` – decal 64 px high, fades with the crossfades (70→84, 150→164); the red "A" sliver
   at frames 158–215 (top right) is inpainted
3. two-pass x264 at 2050k. The mobile poster (frame 0) shows neither, unchanged.

Decal size/position: `LH`, `cx`, `cy` in `composite.py` / `mcomposite.py`.
