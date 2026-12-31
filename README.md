# Cheruvu Residences Demo

Live demo: https://cheruvu-residences-demo.vercel.app/

Interactive residential sales demo for a 14 floor tower with 56 flats. The experience opens directly on the tower, lets a buyer select a floor, see all four flats on that floor, zoom into one flat, walk inside in normal 3D, use the minimap and room buttons, view the sitout and balcony, and start an exact flat WhatsApp enquiry. Broker and owner views are included.

## Run locally

```bash
python3 -m http.server 8001
```

Open `http://localhost:8001/`.

Useful routes:

- Direct flat: `http://localhost:8001/#flat-904`
- Broker link: `http://localhost:8001/?broker=Name#flat-904`
- Bedroom walk: `http://localhost:8001/#bedroom`

## Project structure

- `index.html` contains the page shell and interface.
- `app.js` controls tower, floor, flat selection and the main experience.
- `walk.js` and `rooms.js` control the interior walk and rooms.
- `realism.js`, `hd.js`, `reel.js`, `life.js`, `look.js`, `ext.js` and `owner.js` contain visual, environment and owner view layers.
- `model/` contains the tower, flat, furniture, site and walk geometry data.
- `tex/` contains runtime textures.
- `props/` contains the split plant and standing lamp GLB parts used by the demo.
- `vendor/` contains the local Three.js modules used by the project.

## Current status

This repository contains the clean runtime version deployed at the live link above. Proof screenshots, older demo versions, sales documents and large Blender or GLB source experiments are intentionally excluded.

Sample availability, price and owner data are included for demonstration. A builder must confirm price, carpet area, RERA details, availability and WhatsApp number before client use.

## Technical notes

The project uses vanilla JavaScript ES modules and Three.js on WebGL2 with no build step. Preserve the existing flow: tower first, floor selection showing all flats, flat click zoom in and out, normal 3D walk, minimap tap with slow routed movement, and room buttons that walk rather than teleport.

Only the requested plant and standing lamp GLB props are reused. The standing lamp is constructed geometry and can look coded close up. The exterior is cleaner and more detailed than the earlier version, but it still reads as coded 3D at close facade distance and is not yet photoreal.
