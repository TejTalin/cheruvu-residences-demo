# Cheruvu Residences Demo

Live demo: https://cheruvu-residences-demo.vercel.app/

Public GitHub repository: https://github.com/TejTalin/cheruvu-residences-demo

This README is the complete handoff for Claude. It explains what this project is, what is inside the repository, how the demo reached its current state, every major version attempted, the mistakes made, how often the same problems repeated, how they were addressed, what Tej accepted or rejected, what remains unresolved, and the rules that must be followed before changing anything.

Read this file fully before editing the project. Do not restart from zero. Do not assume the current demo is final. Do not send anything to a builder.

## 1. Current status in one page

Cheruvu Residences is a fictional residential sales demo for Hyderabad builders. It shows one 14 floor tower with 56 flats, four flats per floor, built around a real floor plan layout that must not change.

The current repository contains the clean runtime version deployed at the live link above.

Current facts:

- Repository visibility: public. It was created private on 1 January 2027 and changed to public later that day at Tej request.
- Default branch: `main`.
- Initial clean upload commit: `3c04077`.
- Repository file count at upload: 242 files.
- Repository size at upload: 31.72 MiB.
- Live demo: https://cheruvu-residences-demo.vercel.app/
- The demo opens straight to the interactive tower.
- There is no opening slideshow, intro film, autoplay presentation or theatre overlay.
- Floor selection shows all four flats on the selected floor.
- Flat selection zooms into the exact flat.
- Walk inside is normal 3D, not 360 image rooms.
- Minimap tap slowly walks to the tapped point.
- Room buttons slowly walk rather than teleport.
- Sitout and balcony remain rendered while walking.
- The opposite flat visibility bug was addressed in the cleanup pass.
- Only organised GLB potted plants and standing lamps were imported from the proof assets.
- No whole flat GLB was imported into the main demo.
- Nothing hosted has been sent to any builder.
- No version has been accepted by Tej as builder ready or final.
- Tej had not recorded a final verdict on the cleanup version when this handoff was prepared.
- Muse rated the cleanup exterior about 6.5/10. That was Muse's rating, not Tej's.
- The whole flat GLB proof was rated 5/10 by Tej.
- The current demo is a working base and sales shell, not a photoreal finished product.

The most important quality conclusion from the full history is simple:

> Decoration, colour grading, shader detail and generated pictures placed over coded geometry do not pass Tej's eye. Objects, materials, light, placement and angle to angle logic must be right first.

## 2. Why this project exists

Tej is building a solo freelance offer for Hyderabad residential builders. He is not pitching as an established company or agency. The product is not merely a 3D video, a website or an AI demo.

The intended product is an interactive sales system:

1. Builder sends project designs, brochure, floor plans and approved project material.
2. Tej builds one interactive link for the project.
3. Sales team sends the link to buyers.
4. Broker forwards the same link or QR code.
5. Buyer selects the exact floor and flat.
6. Buyer sees facing, size, availability, builder approved price and furnished home.
7. Buyer walks through the home, balcony, pooja, kitchen and rooms before a site visit.
8. Buyer contacts sales on WhatsApp with the flat number ready.
9. Builder sees views, enquiries, site visit intent, hot flats and dead flats.

Core pitch developed during the project:

> Sir, brochure tells buyer about project. This helps family choose exact home before site visit. Your sales team sends one link. Broker forwards same link. Buyer contacts with flat number ready. You see which flats are hot and which flats are dead. That control is the product.

Strongest comparison line:

> Sir, freelancer will give video. I am giving your sales team one link, your broker one QR, your buyer exact home selection, and you full visibility which flats are hot and which flats are dead.

Business decisions made by Tej:

- Hyderabad real estate first.
- Residential demo first.
- Small builders first.
- Solo freelancer, never pitched as "we" or an established company.
- First five clients at ₹75,000 one time build fee.
- First ₹3 lakh target by February 2027.
- ₹9 lakh minimum by June 2027.
- ₹40 lakh after taxes and costs by June 2027 as the larger target.
- Three demo formats planned:
  1. Residential building.
  2. Twenty five acre villa layout.
  3. Commercial office building.
- Company website can be a paid top up if the builder does not already have one.
- Live assistant chatbot can be a paid add on.
- Chatbot must answer only from builder approved project data. Unknown facts go to sales and must never be guessed.
- Builder relationships matter beyond the first fee because Tej later wants those relationships to become legal and professional circle value in Hyderabad.

Pricing caution:

- Muse proposed showing ₹1.49 lakh as the normal price and staging ₹75,000 as ₹25,000 advance, ₹25,000 working preview and ₹25,000 launch.
- Tej clearly set ₹75,000 for the first five clients.
- The staged payment structure and shown normal price should be reconfirmed before external use.
- Market and competitor pricing researched during the project must be refreshed before being repeated as current fact.

## 3. The father test

Tej's central quality test is the father test.

A middle class family may need the old man in the house to use his savings for the home. He is uncertain how the home will actually look. His son opens the demo, selects the exact flat, shows his father the home, and the family understands how to take the decision further.

Therefore:

- Realism means family decision confidence, not visual show off.
- The exact home must be understandable without software being explained.
- The home must feel like a real Indian family home.
- The buyer must trust the layout, rooms, balcony, light and surroundings.
- If the father asks what the software is doing instead of understanding the home, the demo has not passed.
- A pretty video that does not help the family choose the exact flat is not the product.
- A technically impressive scene that looks coded close up is not enough.

## 4. Non negotiable viewing flow

Preserve this flow exactly unless Tej explicitly asks to change it:

1. Tower visible first.
2. Drag to orbit.
3. Scroll or pinch to zoom.
4. Select a floor.
5. See all four flats on that floor.
6. Click one exact flat to zoom in.
7. Click back or select the floor again to zoom out.
8. Walk inside in normal 3D.
9. Tap the minimap and slowly walk to that room or point.
10. Room buttons slowly walk through the flat rather than teleport.
11. Sitout, balcony, doorway, window, lobby, corridor and core transitions render from both sides.
12. Opposite flat remains visible properly through windows.
13. Exact flat WhatsApp enquiry remains available.
14. Broker link keeps the broker name and exact flat.
15. Owner view remains available as a sales demonstration.

Do not reintroduce:

- Opening slideshow.
- Intro film hiding the tower.
- Scene theatre as the default.
- Slow pan over still scenes presented as the product.
- 360 image rooms in the whole project demo.
- Room button teleport fallback.
- A prettier build that breaks floor selection, flat zoom, minimap routing or walk.

Hosting is not a neutral operation. A previous hosted version broke this flow badly. After every hosting, migration, cleanup or structural change, retest the full flow from a fresh opening.

## 5. Visual and interior standard

Tej's standard:

- Whole building and scenery must feel real and alive.
- Not coded blocks.
- Not a dead 3D floor plan.
- Solid proper objects sitting clearly like real objects.
- Real photo or material finish.
- High clarity close up, described by Tej as 8K picture clarity feeling.
- Logic checked angle to angle.
- No disconnected generated rooms.
- No repeated view pretending to be a different room.
- No object position, scale or identity shifts between angles.
- Windows and balcony views need depth, not shallow backdrops.
- Traffic, clouds, trees, lake and city must behave logically.
- No random or floating boxes.
- Interiors must feel like a normal Indian family home.
- Normal light colours only: ivory, beige, warm grey, sage or soft blue.
- Flats can have distinctive taste, but they must remain harmonious.
- Never cheap, flashy, old looking or foreign penthouse style.
- No wooden flooring inside flats.
- Living and dining should use glossy ivory marble or tile.
- Bedrooms and kitchen should use glossy ivory tile.
- Bathroom should use anti skid tile.
- Balcony should use balcony tile.
- Wood is acceptable for furniture, doors, wardrobe and mandir.
- Softer daylight, gentle contrast, less harsh shadows, less edge sharpening and warm natural finish are preferred while keeping clarity.

Reference bedroom qualities Tej wants matched:

- Soft daylight.
- Walnut grain.
- Plump pillows.
- Sheer curtain folds.
- Glossy ivory tile.
- Sunlight patches.
- Lush plant.
- Beige lamp.
- Ceiling fan.
- Calm ivory walls.
- Normal middle class Indian family home feeling.

## 6. What this repository contains

This repository intentionally contains only the clean runtime version.

Verified structure at upload:

| Area | Files | Size |
|---|---:|---:|
| Root | 23 | 0.72 MiB |
| `model/` | 27 | 17.69 MiB |
| `tex/` | 168 | 10.34 MiB |
| `vendor/` | 4 | 1.35 MiB |
| `props/` | 20 | 1.62 MiB |
| Total | 242 | 31.72 MiB |

Root files:

- `.gitignore`
- `README.md`
- `app.js`
- `city.json`
- `credits.html`
- `ext.js`
- `hd.js`
- `index.html`
- `life.js`
- `look.js`
- `manifest.json`
- `owner.js`
- `plants.json`
- `poster.jpg`
- `poster_m.jpg`
- `realism.js`
- `reel.js`
- `rooms.js`
- `rooms.json`
- `trees.json`
- `walk.js`
- `walk.json`
- `walk.png`

### `index.html`

Contains the page shell, interface, canvas, floor selector, flat panel, bottom navigation, time controls, walk HUD, minimap, enquiry dialog, compare dialog, owner dialog, loading pill, import map and mobile layout rules.

The opening slideshow and presentation overlay were removed. The loader should remain a small loading indicator and the tower should become interactive directly.

### `app.js`

Main controller and the most fragile file.

Responsibilities include project constants, flat designs, renderer, scene, camera, OrbitControls, lights, fog, sky, texture registry, shader patched materials, model loading, tower instancing, floor opening, modes, hash routing, flat panels, comparison, measure tools, WhatsApp enquiry, broker handling, share links, guided tour, pointer picking, keyboard controls, time of day, adaptive pixel ratio and QA hooks.

Important constants:

- 14 floors.
- Floor height 3.15.
- Ground or stilt offset 4.
- Four designs: `01`, `02`, `03`, `04`.
- Hero flat design: `04`.

Hardcoded flat data:

- Design `01`: 3,430 sq ft, 3 bedrooms.
- Design `02`: 2,595 sq ft, 3 bedrooms.
- Design `03`: 2,680 sq ft, 3 bedrooms.
- Design `04`: 4,070 sq ft, 4 bedrooms.

Availability is sample data generated from a deterministic hash. It is not real inventory.

WhatsApp and phone values are empty. The enquiry flow demonstrates the exact flat message but does not send to a real builder number.

### `walk.js`

Controls interior walk, shell and furniture loading, lightmap material handling, collision, route finding, slow routed walking, keyboard movement, joystick state, room detection, ceiling fans, core and lobby loading, reflection handling and day or evening interior light.

Collision is plan based through `walk.png`. Guided route movement intentionally bypasses some collision checks so routed movement can pass through doorways and furniture gaps. Manual movement uses collision.

### `rooms.js`

Detailed hero interior layer for flat design `04` only.

It contains hero surface upgrades, detailed furniture textures, hero furniture geometry, evening lightmap, sheer curtain shader, lamp glow, vertex day and evening lighting and slab marble variation.

Critical limitation: other flat designs do not receive the same detailed hero furniture layer. They use base walk geometry and recolours.

### `ext.js`

Exterior ground, neighbouring buildings, city context, procedural facade shader, trees, planting, site texture and neighbourhood variation.

This file contains substantial GLSL and procedural city generation. Small changes can affect the whole context scene.

### `life.js`

Traffic, parked cars, people, birds, street lights, gate movement, lifts, lobby activity, vehicle lights and moving shadows.

### `look.js`

Time of day, camera and light grading, post processing style passes, contact shading, glow, mirror quality and adaptive quality reduction.

### `hd.js`

The Minecraft HD material and lighting pass. It tunes material response, practical warm lights, contact shadows and film grade without adding decoration boxes.

### `reel.js`

Graphics techniques layer added after Tej shared a reel. It contains texture splatting, haze, image based lighting, light shafts, interior mapping and related shader work.

It does not own interaction, routing, floor selection, flat selection or walk behaviour.

### `realism.js`

Latest exterior realism and opposite flat fix layer.

Responsibilities include opposite flat visibility, sitout and balcony keep zones, facade grooves, slab shadow line, rain streaks, per bay tone, AC units, balcony planters, road markings, kerbs, parking lines, speed breaker, tree mulch, car paint, lamp emissive and plant or standing lamp placement.

Verified final proof counts:

- Slab reveals: 0.
- AC units: 83.
- Balcony planters: 68.
- Road markings: 92.
- Tree mulch rings: 26.
- Plants: 10.
- Standing lamps: 6.

Do not reintroduce slab reveal geometry. Earlier full perimeter strips extended beyond the tower footprint and looked like a wireframe cage.

### `owner.js`

Session level seen, walked and lead tracking plus owner view dialog, sample heat map and sample leads.

Owner analytics are mostly sample data. There is no backend, database, login, CRM or persistent analytics.

### `model/`

Contains 27 JSON files with packed geometry data.

Most geometry is stored as base64 encoded, gzip compressed GLB data inside JSON. `app.js` decodes and gunzips it, then passes it to Three.js GLTFLoader.

Groups include tower and site, furnished cutaway, walk shells, walk furniture, walk extras, core geometry and hero flat furniture.

The GitHub repository does not contain the original Blender source for the main tower. Claude cannot properly remodel the building from source inside this repository alone.

### `tex/`

Contains 168 runtime textures:

- 42 root textures.
- 101 hero interior textures in `tex/h/`.
- 25 exterior textures in `tex/x/`.

Hero texture naming convention:

- `_d`: diffuse or colour.
- `_n`: normal.
- `_r`: roughness.

Some texture files are byte identical under different names, mainly shared normal and roughness maps for cloth variants. Do not delete them as duplicates without checking dynamic texture name construction in `rooms.js`. The filenames are part of the material lookup system.

### `props/`

Contains 20 split parts of the plant and standing lamp GLB:

- `plants-lamp.part.00` to `plants-lamp.part.19`.
- Combined GLB size: 1,695,468 bytes.

`realism.js` fetches all 20 parts, concatenates them in order and parses the result as GLB.

Only these props were approved for reuse:

- `Plant01`
- `Plant02`
- `StandingLamp`

Important bug history: the GLB nodes carry baked offsets. The lamp had about a +4 metre offset and Plant01 about a -2 metre offset. `realism.js` centres each clone on its own footprint before placement. Removing that centring will misplace plants and lamps by metres.

The standing lamp is constructed geometry, not a scanned product. It is acceptable at distance but can look coded close up. Never describe it as scanned.

### `vendor/`

Contains local Three.js r160 modules, OrbitControls, GLTFLoader and BufferGeometryUtils.

## 7. How to run

This is a static browser project with no build step.

Serve it over HTTP:

```bash
python3 -m http.server 8001
```

Open:

```text
http://localhost:8001/
```

Useful routes:

- Tower: `http://localhost:8001/#tower`
- Floor 9: `http://localhost:8001/#floor-9`
- Flat 904: `http://localhost:8001/#flat-904`
- Broker link: `http://localhost:8001/?broker=Name#flat-904`
- Bedroom walk: `http://localhost:8001/#bedroom`

Do not judge the project by opening `index.html` as a file. It fetches JSON, textures and prop parts and must be served over HTTP.

## 8. Evidence labels used in this history

This project history contains Tej verdicts, Muse claims, deployment checks and estimates. They must not be confused.

- **Tej verdict:** Tej directly accepted, rejected or rated something. This is the strongest evidence for quality.
- **Recorded verification:** Browser, GitHub, deployment, HTTP, hash, file inventory or headless QA evidence recorded at the time.
- **Muse claim:** Muse or a subagent reported that something was built, fixed or checked. Tej did not necessarily judge it.
- **Muse estimate or opinion:** Rating, pricing, route recommendation or progress percentage. Do not present it as fact.
- **Unresolved:** No later acceptance or verification was recorded.

Important examples:

- Whole flat GLB 5/10 was Tej's rating.
- Cleanup exterior 6.5/10 was Muse's rating.
- Progress percentages during overnight work were estimates without a grounded checklist.
- Historical paid generation prices are unverified and must be checked again.
- Headless phone viewport QA is not a real phone frame rate test.


## 9. Full history

### Before 25 December 2026

Tej first explored premium interactive real estate experiences for Hyderabad developers. The early idea included picking a floor, viewing a home room by room and changing light through the day.

An earlier arrangement with Likith as a 50/50 partner was superseded. Tej later made the venture solo. Likith remained relevant only because Tej said Likith agreed to sign, receive builder payments and handle taxes. That payment and tax structure still needs written terms and CA confirmation before money is taken.

Muse started one early demo, Tej told Muse not to build it, and Muse stopped. That early build should not be treated as the current project foundation.

### 25 December 2026: Business pivot and first outreach

Tej shared a demo or reel and said he was already building a demo to sell to Hyderabad builders. His concern was credibility. He is non technical and a law student, builders also have AI, and builders may have smart sons or staff who could build something similar.

Muse reframed the offer from AI or 3D into one WhatsApp sales link with exact flat selection, broker forwarding, WhatsApp enquiry and owner visibility.

Tej then clarified:

- Likith is out of the venture.
- Tej is solo.
- AI builds from the builder's own designs and materials.
- Company website is a paid top up.
- Three demos are planned: residential, villa layout and commercial office.
- Small builders first.
- First five clients at ₹75,000.
- First ₹3 lakh by February 2027.
- ₹9 lakh minimum and ₹40 lakh after taxes and costs by June 2027.
- Builder relationships should later become Hyderabad professional circle value.

Tej identified defects in the existing demo:

- Lift lobby and external areas weak.
- Building shallow from outside.
- Sitout and house empty.
- Felt like an interactive 3D floor plan rather than a real home.
- Roads and play area weak.
- Surroundings like empty farmland with one curvy road.
- Opposite side and outside views unfinished.
- Empty blocks below selected floor.
- Flats empty and unfurnished from outside.
- Interiors unfinished from buyer viewing point.
- Gate missing.
- Grass covering areas where roads should be.

His production sequence was:

1. Finish Blender and code foundation.
2. Use Higgsfield only as final paint and interior finish.
3. Stop at his approval gate before the final step.

That approval gate was later reversed only for one specific Claude sleep run. It should not be treated as a general rule.

### 25 December: Lead research and right person outreach

Muse reported lead research:

- 95 projects reviewed.
- 29 kept.
- 49 excluded.
- 17 unresolved.
- First batch of 10.
- Next batch of 12.
- Seven on hold.

Important caution: TG RERA, promoter match, certificates, OC, possession, unsold inventory and developer owned inventory still needed direct rechecking before remaining flat claims were used.

Tej rejected messaging business or sales accounts that would ignore him. His rules were:

- Find the right person first.
- First message must not look mass market, agency like or spam.
- Know the builder's property properly.
- Do not make it feel like a cold call.
- Ask permission before sending video or link.
- Only one client is needed first.
- Buy a separate WhatsApp Business SIM only after the first client.

Muse initially named the wrong first Aniva contact. After Tej pushed on right person routing, Muse corrected the target to Nandan Kambampati, Director Strategy and Growth.

Sniper three:

1. Aniva Group, Empire Greens, Tellapur. Right person: Nandan Kambampati.
2. Cozy Essence Builders, Abhikhya, Kompally. Right person: Pavan Kumar Reddy Adhireddy.
3. S S Constructions, Navya Tej Pratap Residency, Uppal Bhagath. Right person: Madhu Sir.

Tej himself sent three WhatsApp forwarding messages asking permission to send a 45 second demo video.

Results:

- Aniva: no reply in the screenshot.
- Cozy: automated business reply asked Tej to send the 45 second video for forwarding to Pavan Kumar Reddy Sir's office.
- S S: generic auto reply only.

Critical distinction: Cozy's reply was automated. It was not the owner personally replying, approving the product or agreeing to a meeting.

No demo video, demo link, price proposal or meeting request was sent after those permission messages.

### 25 December: Existing Cheruvu foundation

Tej described the existing demo:

- One tower.
- 14 floors.
- 56 flats.
- Four flats per floor.
- Real floor plan layout cannot change.
- Blender with Python scripts.
- Browser Three.js r160.
- Orbit, open floor, enter flat and walk freely.
- Day and night slider.
- Traffic, lake and city.
- Cycles baked lightmaps.

Known weaknesses:

- Furniture built from simple shapes.
- Small colour only textures without enough bump or roughness detail.
- Blurry reflection capture making marble look flat.
- Trees, cars and city simple close up.
- Exterior bright and clean but coded.
- Living room spacious but empty and too white.
- Lobby lacked life, plants, lighting depth and material richness.

Constraints then:

- Zero budget.
- No paid tools.
- Free sources only.
- Two core machine, 8 GB RAM, no graphics card.
- Apple Silicon MacBook Air also available.
- Must run on laptop and normal phone.
- Free walking required.
- Demo must match what the builder will deliver.

### 25 December: Claude agents and sleep run

Tej used Claude with multiple agents for exterior, interior, lighting and assets or phone speed.

Problems recorded:

- Four agents ran for more than 35 minutes without the first flat 904 proof.
- Floor view stayed stuck inside the flat after walking.
- Pressing Stop ended the agents.
- Claude then planned to finish solo from what survived.
- Tej instructed Claude to continue while he slept, finish by 1:00 PM, hard stop by 1:30 PM, add drone flyaround and mist, not wait for approval and show whatever was built.
- No verified accepted Claude delivery at the deadline appears in the reviewed chat.

Lesson: agent count is not progress. Require one visible proof, exact ownership, separate files, checkpoint, defect list and lead integration check.

### 25 December: Painted demo v1

Muse took over the painting work and delivered a painted version with richer dusk sky, mist, city haze, glowing windows, film grade, marble shine, glass reflection and a guided journey.

Muse claimed the first ten seconds no longer read as coded blocks. Muse also admitted trees, far city and the bright sparse living room still revealed 3D close up.

Delivery friction:

- Demo was split into two zip parts.
- Tej initially opened separate folders and saw a directory listing.
- He had to merge the texture folder manually.

Tej verdict:

> Nothing changed much. I do not see a difference.

Muse admitted the painting was too safe. Colour grade, mist and glow changed mood slightly, but base geometry, trees, city and living room still looked coded.

Mistakes:

1. Decoration and grading over unchanged geometry.
2. Overstated delivery language.
3. Proof film assembled from rendered frames, not a live journey.
4. Split zip burden placed on Tej.
5. Cozy sending instructions prepared before Tej judged the version acceptable.

### 25 December: Stronger realism v2

Muse added lake details, avenue trees, shrubs, festoon lights, planters, bus shelter, tea stall glow, hoarding, lived in facade details, richer living room and balcony details.

Muse admitted trees were dark silhouettes close up, cushions and fruit were simple shapes, city windows remained checkered, phone frame rate was unproven and the proof film was still assembled from rendered frames.

Tej asked why one zip could not be supplied. The full zip was about 39 MB and had been split because of attachment limits.

Tej verdict:

- Only fancy decoration.
- Nothing else became better.
- Same old building blocks.
- Random boxes in the air.

Muse admitted it had added decoration while the main building blocks, surfaces, shadows and reflections remained coded.

Mistakes:

1. Repeated the v1 failure pattern.
2. Added visible logic errors, including floating boxes.
3. Claimed visible improvement without solving the core visual problem.
4. Proof remained frame assembled rather than a real moving journey.
5. Split delivery created friction again.

### 25 December: Minecraft HD framing

Tej framed the progression as:

1. Mid graphics.
2. Minecraft HD.
3. Final proper real image, as if the place really exists.

He said Instagram creators use Higgsfield for the final stage. He wanted a creative working alternative, not a failed model.

Muse proposed shader HD, ComfyUI repainting, video restyle, Blender Cycles and Gaussian splat experiments.

Tej corrected the thinking:

- Think like a freelancer or agency head.
- At ₹75,000, the demo cannot look like slop a builder or his son could vibe code with Claude Pro.
- It must prove Tej can do better with AI.
- Competition can copy it, but he needs just one client to start.
- First solve how to convert the demo into real images and apply them to code.

Muse proposed precomputed real scenes inside a code theatre. That idea later contributed to the final theatre version, which Tej rejected because it damaged the easy viewing flow.

Lesson: precomputed scenes cannot replace the interactive product.

### 25 December: Minecraft HD build

Tej approved Minecraft HD first, with logic rules:

- Correct door swing and walking paths.
- Sofa facing TV.
- Dining near kitchen.
- Sensible pooja corner.
- Balcony access from living room or bedroom.
- Curtains at glass.
- Fan above seating.
- AC on wall, not floating.
- Rug under furniture.
- Plants not blocking paths.
- Kitchen vessels on counters.
- Logical bathroom fixtures.
- Bed headboard against correct wall.
- Wardrobe doors able to open.
- No random boxes in air.
- Left side traffic in lanes.
- Separate gate entry and exit logic.
- Trees not blocking roads or views.

Muse delivered the HD version with decoration removed, shader and material layer, softer shadows, practical warm lights, material differences, greener trees, drifting clouds, lake shimmer, tree sway, left side traffic and bigger controls.

Muse's honest verdict:

- Clear visible jump, strongest at gate and living room.
- Still not photoreal.
- Centre city windows checkered.
- Night lake dark and flat.
- Real phone frame rate unproven.
- No hosted live link verified then.
- Nothing sent to a builder.

Tej verdict:

> Look great better but still needs some tuning but fine proceed to the final real scene stage.

This was the first clear positive verdict on a Muse demo version. Minecraft HD became the accepted base, not the final product.

### 25 December: Final real scene theatre

Muse delivered a final real scene stage with repainted hero lake, gate, living and balcony scenes, scene theatre, 360 lobby and dining views and sales features.

Muse admitted lobby and dining 360 still looked 3D, master bedroom opened the 3D walk rather than a photoreal scene, phone frame rate was unproven and sample data remained.

Tej verdict on the proof video:

> This looks worse than PPT slide show.

Tej verdict on viewing:

- Muse changed the previous settings.
- Previous way of viewing was easy.
- Honestly, nothing changed in the experience.

Muse admitted the video was a slow pan over still scenes and the default had changed into scene theatre. Real scenes sat on top while the core model remained the same.

Mistakes:

1. Changed a liked viewing flow without Tej asking.
2. Replaced interactive experience with presentation.
3. Proof video was a slideshow, not a buyer journey.
4. Hero repaint was presented as a bigger product jump than Tej experienced.
5. Core coded model remained visible.

Correct fix identified: restore HD viewing as default and use real scenes only where they improve flat trust.

### 25 December: Bedroom 360 test

Tej made real 360 flat viewing the priority. Each flat should have movement inside, no burnt rendering and no code made feeling. The design had to come from builder and customer perspective.

Tej supplied an exact bedroom reference image and insisted that exact image be converted into the bedroom 360 view, not used only as a loose style reference.

Muse delivered a bedroom test with the reference as anchor front view, generated left, right and back views, hotspots and the previous easy HD viewing preserved as default.

Muse verdict: partial pass.

What worked:

- Centre anchor and back door views read real.
- Correct middle class Indian family style.
- No burnt rendering in anchor view.

What failed:

- Side transition ghosting.
- Ceiling and floor stretch.
- Generated left and right views disagreed slightly.
- One 2D image cannot invent true behind camera geometry perfectly.
- Drag feel still needed Tej's judgement on his own machine.

Tej accepted the direction as better and asked for a generation system because free ChatGPT limits would not produce enough images.

### 25 December: Kaggle decision

Tej approved connecting Kaggle and told Muse to handle the rest.

He also shared the Omnya Lab Full House Guide PDF. The guide is method reference only. Do not share it, copy its house or copy its text.

Useful method points recorded:

- One finished photo sets materials.
- Exact 3D shapes and locked camera stops guide repainting.
- Start and end frames guide clips.
- Phone delivery uses fast frames and one link.

Kaggle setup problems:

- Phone verification blocked GPU and internet at first.
- Private notebook created.
- GPU selected.
- Kaggle refused GPU start because the account was too new.
- Persona identity verification required.

First Kaggle bedroom 360 used SDXL with a panorama LoRA. It failed production QA:

- Washed or burnt highlights.
- Duplicate warped beds and furniture.
- Ceiling fan and wardrobe unclear.
- Weak equirectangular geometry.
- Visible seam.

Second Kaggle version improved highlights and seam but still failed:

- Warped geometry.
- Duplicate bed shapes.
- No clear ceiling fan.
- Ambiguous wardrobe.
- Distorted ceiling and floor poles.
- Green rug artifact.
- Synthetic depth ControlNet hurt more than helped in that run.

Tej told Muse not to keep testing and failing. He wanted the smartest route, better approach and demo output as early as possible.

Muse revised the route:

1. Floor plan skeleton is truth.
2. Reference bedroom is taste.
3. Camera locked at front, left, right and back.
4. Same centre point, lens and light.
5. AI only paints the locked view.
6. No layout invention.
7. Stitch views into 360.
8. Repair seams.
9. Father QA for single bed, clear fan, clear wardrobe, real curtains, no burnt highlights, no duplicates and door back to living.

### 25 December overnight: Complete integrated build

Tej gave Muse one hour, no rush, complete the entire project, return the final version with no mistakes, view it personally and check 3D positions and angles.

Muse reported a complete build with easy HD viewing default, no theatre first, four designs reused across 14 floors and 56 flats, room panoramas, hotspots, exact flat handling, WhatsApp enquiry, family share, broker tagging and sample owner view.

Reported limits:

- Dining kitchen was a shifted tinted living panorama, not a unique room.
- Balcony was terrace derived, not a unique room.
- Master bedroom seam ghosting remained.
- Real phone frame rate and drag feel unproven.
- Availability, price and owner data were sample data.
- Kaggle candidates were not accessible locally at first.
- Nothing sent to a builder.
- Tej had not yet judged it in the 25 December record.

This was not an accepted final demo. Later history shows Tej rejected the integrated direction because generated rooms were disconnected and objects were not solid photo textured 3D.


### 26 December 2026: Kaggle rooms integrated and rejected

Muse generated five Kaggle room panoramas using a floor plan skeleton and Tej's bedroom reference:

- Bedroom.
- Living.
- Balcony.
- Bedroom 2.
- Dining.

Reported seam ratios ranged from 0.31 to 3.21. Bedroom seam ratio was reported as 2.95. Burnt highlights, ERP pole problems and reuse limits remained.

Process mistake: generated rooms first sat in a separate Kaggle notebook rather than inside one usable demo. A generated asset is not progress until it is integrated and judged in the product.

The rooms were regenerated and integrated across four designs and 56 flats. Reported zip size was 48,719,333 bytes with 285 files.

Defects:

- Same five rooms reused with tint variation only.
- Balcony showed daytime city and trees, not intended dusk lake view.
- Living room TV looked curved.
- Some windows too bright.
- Hotspot directions might not match generated doors.
- Real phone drag feel unproven.
- Sample data remained.

Tej rejected it as not the final output he asked for.

His core correction:

> Objects must be solid 3D objects wrapped with real photo texture, not code constructed plain objects or disconnected generated room pictures. This applies across the whole project.

The bed was his example. A generated bedroom picture was not enough if the bed was not a solid object with real material finish and stable position from different angles.

### 26 December: Blender bedroom proofs

Tej authorised Blender. Blender 4.2.9 LTS portable headless was installed locally outside this repository.

Muse delivered solid object photo wrapped bedroom proofs. Tej compared them with the reference photo and rejected the realism.

After rebuilds, Tej clarified:

- It needed to be the same as the photo, not merely closer.
- Muse should check the guide method again.
- Third version still did not match at all.
- Third version still looked like Minecraft.

Reported defects:

- Pillows too smooth.
- Sheet flat and pale.
- Plant spiky.
- Rug mottled.
- Floor reflection weak.
- Composition and tone closer, but not identical to reference.

Lesson: calling something photo wrapped does not make it photographic. Geometry, cloth shape, bevels, texture resolution, lighting, shadows and material response still read as coded.

### 26 December: Execution route research

Tej told Muse to look beyond Kaggle, think like a senior designer, check how a reference image is applied to code for objects such as the bed, and explore execution routes for the whole project.

Muse proposed:

1. Geometry truth from Blender or code.
2. Photo beauty from AI repainting.
3. Camera rail with locked stops.
4. Sales shell for exact flat selection, WhatsApp, broker and owner flows.

Other proposed components included fal or Replicate repainting, Nano Banana, Seedream or FLUX, Kling or Runway movement, TRELLIS.2, Meshy, FurniMesh, SAM 3D, Gaussian splat from a real sample flat, Polycam, Scaniverse, PlayCanvas and Atlas as a bedroom test.

Cost estimates given then were Muse estimates, not approved spend and not current verified prices.

Tej did not approve the full stack, any new account or any spend.

### 26 December: Free Higgsfield and Gemini

Tej shared a reel suggesting a free Higgsfield route. Muse concluded the app shell may be free, but generation runs through a Muapi API key and paid generation balance. It is not fully free.

Tej did not approve a Muapi account, key or spend.

Tej then chose connecting Gemini in the browser over using a Gemini API key. No subscription or purchase was made.

Gemini generated left, right and back bedroom views from Tej's reference. They looked more photographic than Blender or Kaggle, but had defects:

- Visible Gemini sparkle mark.
- Plain back wall.
- Repeating wardrobe.
- Views did not automatically form one logically consistent room.

Tej clarified the bedroom must not be only a locked setting. He wanted movement in the bedroom, view from the door, entry into the washroom and 360 look around.

### 26 December: Gemini bedroom and bathroom viewer

Tej set an overnight challenge to finish bedroom including bathroom as a movable final version by 8am, with a usage cap, and to keep checking so the result would not be slop or flop.

Muse generated bathroom views and integrated bedroom and bathroom image plates into a viewer with 360 drag and guided camera rail:

- Door entry.
- Bed.
- Wardrobe.
- Window.
- Washroom door.
- Basin.
- Shower.
- WC.
- Back to bedroom.

It was not free walking.

Tej told Muse to look at the contact sheet properly. Muse then admitted:

- Bedroom front, right and left repeated almost the same view.
- Wardrobe moved between views.
- Wardrobe leaned or warped.
- Bathroom WC position changed.
- Bathroom vanity changed.
- Bathroom window layout changed.
- Stitched pictures did not form one proper room.

Tej correction:

- Do not rush.
- Check each image's logic.
- Common object positions must not shift as viewpoint changes.
- Bathroom back and basin views were specific examples.
- These were huge visible mistakes.
- They must not repeat.
- Research a better method if lost.

This became a permanent QA rule: audit object identity and position angle to angle, especially thresholds and opposite views.

### 26 December: Consistent room research

Muse researched consistent generated room views and concluded the best free Gemini route was:

1. Build a Blender clay object map.
2. Generate master view first.
3. Generate one angle per turn.
4. Attach master view, clay target view and nearest accepted view.
5. Audit immediately before accepting the angle.

Root cause: independent prompt generated views reinvent the room each time.

Long term conclusion: exact consistency requires one fixed 3D object scene with locked coordinates or a Gaussian splat captured from a real sample flat. Generated plates can improve beauty, but they are not geometry truth.

### 26 December: Rebuilt Gemini viewer rejected

Audited retakes replaced bedroom left, bathroom shower and bathroom back views.

Deliverables reported:

- Bedroom and bathroom folder.
- Zip about 8.7 MB.
- Contact sheet.
- Thirteen second moving proof.
- JavaScript, local server and zip checks passed.

Remaining defects:

- Guided rail, not free walking.
- Seam ghosting at some drag angles.
- Slight wardrobe scale drift.
- Desk chair drift.
- Approximate bathroom mirror reflections.
- Phone frame rate untested.

Tej later said Muse was still unable to do it properly.

Muse admitted patching Gemini pictures reinvents the room at each angle. Wardrobe scale, chair style, bed and rug logic, bathroom reflections and fittings drift. Stitched plates are not one proper room.

Important clarification: the bedroom and bathroom viewer was a code shell with Gemini image plates stitched into panoramas. It was not solid 3D objects in code. That was why object positions shifted.

### 26 December: Hosting and flow break

Tej directed Muse to put the bedroom and bathroom demo on GitHub and Vercel free domain, not send it to people yet.

GitHub problems:

- Connector was connected.
- Browser GitHub sign in failed at that time.
- Repository creation was blocked by integration permission.
- Connector snapshot route could not properly upload binary image assets.
- Muse asked Tej to create the private repository himself and select it for access.

The bedroom and bathroom demo was deployed directly to Vercel:

https://cheruvu-bedroom-demo.vercel.app/

Hosting did not make the room acceptable. It remained a rejected image plate proof.

Tej then told Muse to host the whole Hyderabad project, leave the bedroom normal and not continue special bedroom image plate work.

Main live version:

https://cheruvu-residences-demo.vercel.app/

Muse claimed it included tower, lake, gate, compound, lobby, floor and flat selection, living, dining, bedrooms, balcony, WhatsApp, broker, owner, day and night, walk and orbit.

Tej then directed:

- Remove 360 image views.
- Keep it normal.
- Restore walking in the bedroom.
- Preserve original easy flow.

First restoration attempt failed. Tej said he could not walk inside properly, did not like the reported fix and Muse had messed it up very badly.

Root causes later reported:

- Autoplaying intro film hid the tower.
- Flat click crash remained after pano removal.
- Resized collision mask broke minimap routing and WASD.
- Hosting and migration broke the flow Tej already liked.

Muse then reported restoring tower first, orbit, zoom, floor selection with all flats, flat zoom in and out, door entry walk, minimap slow walk, room button slow walk and no 360 images.

Lesson: every entry view, selection, zoom, minimap path, walk route and back path must be retested after hosting or migration.

### 26 December: Graphics techniques reel pass

Tej sent a graphics techniques reel and told Muse to apply it.

Muse implemented or claimed:

- Texture splatting.
- Rayleigh style haze.
- Stronger image based lighting.
- Crepuscular shafts.
- Interior mapping behind tower glass.
- LOD far context.
- Procedural Hyderabad streets.

Tej verdict:

- Not much difference.
- Much still looked very coded.
- It did not look like a proper clear 3D object or real image.
- He expected 8K clarity walking through the flat or outside.

Lesson: named shader techniques do not compensate for weak objects, textures, placement, lighting and material finish.

### 26 to 27 December: Blender asset proof

Muse proposed one living corner proof with scanned or sculpted assets, cloth folds, seams, bevels, high resolution PBR textures, baked light and optimised GLB. The main demo would remain untouched until the proof passed Tej's eye.

Tej approved the Blender asset proof.

Live proof:

https://cheruvu-asset-proof.vercel.app/

Assets reported:

- Poly Haven CC0 sofa.
- Chair.
- Potted plant.
- Coffee table.
- Side table.
- Desk lamp.

Quality compromises:

- Web version used decimated geometry.
- Textures reduced to 512px.
- Browser close clarity lower than source assets and Cycles renders.
- Sofa vintage ornate rather than modern Indian family style.
- Lamp orange desk arm rather than floor lamp.
- Room shell plain.

Tej first opened it and saw a blank page.

Root cause: GLB parts from part 10 onward were requested with wrong zero padded filenames.

Fix reported:

- Filenames corrected.
- Redeployed.
- Loading poster added.
- Loading percentage added.
- Error state added.
- GLB validation added.
- Local Three.js files used.
- Objects verified visible in headless checks.

Tej verdict after fix:

- Actually looks good.
- Still missing real feeling.
- Still missing clarity and finish of a real object.

Lessons:

- A proof is not delivered if the first user view is blank.
- Split asset filenames must be tested from the live link.
- Scanned assets improve object quality, but wrong style and aggressive compression still break the target.

### 27 December: Digital Twins reel checked

Tej shared another reel and asked Muse to check the creator account.

Muse reported the method as Gaussian splatting volumetric tour from a detailed 3ds Max, Blender or SketchUp scene, with course and platform promoted.

Tej did not approve buying the course, using the platform or paying for Digital Twins.

Account numbers and pricing from that check must be reverified before use.

### 27 December: Constructed splat proof

Muse built a constructed splat style proof from Blender scene depth.

Live proof:

https://cheruvu-splat-proof.vercel.app/

Important correction: this was not trained 3D Gaussian splatting. It was constructed splats generated from Cycles depth.

Muse compared it with a high texture GLB fallback and reported:

- GLB clearer close up.
- GLB more solid close up.
- Constructed splat showed dot texture on floor and wall at angles.

Tej chose high texture GLB over constructed splat, told Muse to scale it to the whole flat, remove wooden flooring and soften the sharp image.

### 27 December: Whole flat GLB proof

Live proof:

https://cheruvu-flat-glb-proof.vercel.app/

Scope claimed:

- Living.
- Dining.
- Pooja.
- Kitchen.
- Master bedroom.
- Bedroom 2.
- Bathroom.
- Balcony.
- Drag look.
- WASD and arrows.
- Joystick.
- Room buttons with slow routed walk.
- Tappable minimap.
- Collision.
- Hash deep links.

Construction reported:

- Poly Haven CC0 scanned assets where possible.
- Sofa, beds, kitchen, mandir, bathroom fixtures and wardrobes built in Blender with CC0 PBR textures.
- Hero textures capped for web.
- Meshopt packed.
- Web GLB about 12.2 MB.

Tej corrections applied:

- No wooden flooring.
- Ivory marble or glossy ivory tile.
- Bathroom anti skid tile.
- Balcony tile.
- Wood only for furniture, doors, mandir and wardrobe.
- Softer warm daylight.
- Gentle contrast.
- Soft shadows.
- No edge sharpening.
- Warm natural finish with clarity retained.

Honest defects:

- Constructed sofa and beds simpler close up.
- Pooja idol abstract brass form, not a real murti.
- Flowers looked like soft balls close up.
- Balcony hedges and city simple.
- Bathroom mirror was a light panel, not true reflection.
- Bedroom curtains blew out slightly.
- Dining cloth pattern too strong.
- Art canvases plain.
- Kitchen upper cabinets blocky.
- Phone frame rate not device tested.
- Proof quality, not builder final.

Tej verdict: 5/10. Some things still looked coded. He pointed Muse back to the reels, guide book and other material he had sent.

### 27 December: Higgsfield and free alternatives

Tej asked whether only Higgsfield could produce the desired result.

Muse concluded a Higgsfield type layer was necessary for Tej's quality target:

- Blender or GLB supplies skeleton, exact layout and camera.
- Nano Banana or equivalent repaints locked views as real photographs.
- Kling or equivalent creates movement between real start and end frames.
- Website and sales shell preserves exact flat selection, WhatsApp, broker and owner flows.

Muse also said:

- It does not have to be the Higgsfield brand.
- Same model classes through Muapi or fal could work.
- Free GLB alone would remain around 5 to 6 out of 10.
- Free Gemini proved photographic quality but failed consistency and movement.
- Kaggle open models were weaker.

The 5 to 6 out of 10 ceiling was Muse opinion, supported by Tej's 5/10 rating but not a measured guarantee.

Tej asked whether a free Groq API key could power open source Higgsfield.

Muse conclusion:

- Groq provides text, vision understanding and speech.
- Groq does not provide the needed image or video generation.
- Groq can help with prompts, logic checks and chatbot.
- Groq cannot repaint the flat or create Kling style movement.
- Open Higgsfield requires a Muapi API key.

Tej asked where to get a free API key. Muse concluded there was no free working key route. Key creation may be free, but generation balance is paid.

Historical pricing claims made then must not be treated as current. Verify pricing, quota, licence and commercial terms before any spend decision.

Tej did not approve Muapi, Higgsfield, fal, Modal, Meshy, FurniMesh, Digital Twins or any related spend.


### 27 December: Main project cleanup brief

Tej redirected work from separate proofs back to the existing building project.

Tej instructions:

1. Improve code realism and perfection of the existing building.
2. Fix the bug where standing near a window made the opposite flat impossible to see properly.
3. Check for other bugs.
4. Remove slideshow presentation from the start.
5. Open straight into the interactive tower.
6. Check whether better languages should be used.
7. Use plants and standing lamps from the GLB.
8. Organise them properly in the space.
9. Import nothing else from the GLB.
10. After cleanup, a different website upgrade would follow, which Tej would explain later.
11. Take time.
12. No rushy or sloppy work.
13. Add two extra subagents if useful, provided Muse checked their work.

A usage cap was set for the overnight cleanup. Tej repeatedly asked for progress. Muse gave percentage estimates without a visible completed checklist. Those percentages were not reliable project data and should not be repeated as fact.

### 27 December: Language and engine research

Verdict: do not migrate engine or language now.

Current stack:

- Vanilla JavaScript ES modules.
- Three.js r160 vendored locally.
- WebGL2.
- No build step.

Reasoning:

- Realism bottleneck is objects, textures, light, placement and draw calls.
- Language is not the bottleneck.
- Rust, WASM, Babylon.js, PlayCanvas or React Three Fiber would require scene and shader rewrites.
- Migration risks breaking Tej's preserved easy flow.
- No guaranteed visual gain.
- WebGPU is promising but custom shaders need conversion and WebGL2 fallback remains essential for phones and in app browsers.

Recommended later stack:

- Keep Three.js WebGL2 for the 3D scene.
- Add Vite and TypeScript incrementally only around the later website shell and data layer.
- Keep 3D modules plain JavaScript until stable.
- Test WebGPU later in a separate branch.
- Use glTF, Meshopt, KTX2 or Basis, instancing and LOD for performance where appropriate.

No migration was performed.

### 27 December: GLB plant and lamp audit

Suitable scanned plants were Poly Haven CC0.

`potted_plant_01`:

- Beautiful hero plant.
- Heavy raw source.
- Too heavy for repeated use without optimisation.

`potted_plant_02`:

- Lighter repeat plant after decimation.

Lamp problem:

- No true scanned standing floor lamp existed in the proof asset sets.
- Desk lamp substitutes were the wrong object.
- Ceiling lamp substitutes were the wrong object.

Constructed standing lamp:

- Cone, cylinders and sphere geometry.
- Acceptable at distance with warm shade and brass.
- Still coded close up.
- Must never be described as scanned.

Optimised props:

- About 1.7 MB.
- Plant01 and Plant02 decimated.
- Lamp constructed.
- Placement target: 10 plants and 6 lamps.
- Maximum three real point lights.
- Other lamps emissive shade only.
- Organised pairs, not random scatter.
- Hero plants only at gate and lobby.
- Keep paths, parking, gate entry, gate exit and opposite flat views clear.
- No floating or clipping.

### 27 December: Opposite flat and slideshow QA

P0 bug found: opposite flat fix existed but never switched on.

- `setWalkFlat` existed in `realism.js`.
- It was designed to discard only the walked flat's tower shell by world space box and floor height.
- `app.js` only called `setWalkFlat(null)` when stopping walk.
- `startWalk` never passed the walked flat's box.
- Duplicate tower shell remained visible around and through the walk interior.
- Duplicate shell blocked window and opposite flat view.

Lesson: a function existing in code is not a fix. The runtime path must activate it and the user view must prove it.

Second problem: painted glass hid real opposite rooms.

- Interior mapping on glass faded in with camera distance.
- Curtain hash could become too opaque.
- Standing at the user's window, opposite facade could show a painted fake room rather than the real opposite interior.

Required fix: fade glass mapping near camera, cap curtain alpha and preserve real opposite rooms during walk.

Facade shader bug:

- Shader used view space normal as if it were world space.
- Grooves, tone cells and streak axis could shift as camera orbited.
- Fix required instancing aware world normal.

Slideshow removal left broken dead code:

- Opening itself was clean.
- Dead film functions still referenced removed DOM.
- Replay and hold functions could throw.
- Film canvas and CSS remained.
- `story.js` was still imported.
- Broken film API remained live.

Required fix: delete film code, API, canvas, CSS and import cleanly.

Guided tour ambiguity:

- Guided tour still existed under Building panel.
- It was not the opening slideshow.
- Tej only asked for slideshow removal from the start.
- Tour cuts cameras and teleports walk position in two steps.
- That conflicts with Tej's slow walk rule if judged as normal flow.
- Whether Tej wants the guided tour kept remains unconfirmed.

Room button teleport fallback:

- Slow walk worked when routing succeeded.
- Route failure directly assigned walker position.
- That broke Tej's no teleport rule in the failure case.
- Required fix: remove teleport fallback.

Tour and walk race:

- Tour walk steps called async walk start.
- Ending tour during load could still enter walk quietly.
- Phone user could be stranded without visible back control.
- Required fix: tour generation token checked after async start.

Loading problems:

- First floor click paid homes load.
- Hero flat files loaded sequentially.
- Progress could sit at 100 percent while large files downloaded and parsed.
- Required fix: preload homes in parallel, warm walk pack on idle and parallelise hero fetches.

Props problems:

- Props loaded asynchronously after tower was interactive.
- Counts could be set before successful placement.
- Counts could lie if node lookup failed.
- Required fix: gate counts on successful placement, fade in props, use correct bounding spheres and frustum culling.

Visual defects in cleanup proofs:

- AC units reading as black oval discs.
- Balcony planters reading as green blobs.
- Slab reveals as strong regular lines.
- Thick saturated yellow road line.
- Zebra and speed breaker blocks reading toy like.
- Lamps not clearly visible at gate.

### 27 December: Sitout bug found by Tej

Tej flagged another bug:

- Standing in the sitout, the inside part did not render.
- If Muse missed that, it meant Muse was not doing the work properly.
- There would probably be more bugs.

Muse admitted the specific sitout bug was missed in first QA.

Required checks added:

- Sitout looking inside.
- Inside looking at sitout.
- Balcony looking inside.
- Lobby.
- Corridor.
- Core.
- Opposite flat.

Lesson: threshold spaces must be tested from both sides. A room screenshot alone does not prove the transition.

### 27 December: Cleanup deployed, then visual defect caught

Muse reported cleanup deployment to the main Vercel link.

Changes claimed:

- Facade panel grooves.
- Slab shadow lines.
- Rain streaks.
- Per bay tone.
- Correct world space normal.
- AC outdoor units.
- Balcony planters.
- Driveway dashes.
- Zebra crossing.
- Kerbs.
- Visitor parking lines.
- Speed breaker.
- Tree mulch rings.
- Clearer car paint.
- Night head and tail emissive.
- Softer dusk grade.
- Glass interior mapping faded near camera.
- Curtain alpha capped.
- `setWalkFlat` actually called in `startWalk`.
- Only current flat tower shell hidden.
- Sitout and balcony keep zones.
- Lobby, corridor and core never hidden.
- Slideshow, intro film, tour autoplay and presentation overlay removed.
- Dead film code and `story.js` deleted.
- Only optimised potted plants and standing lamps imported.
- Ten plants and six lamps.
- Maximum three real point lights.
- Fade in, bounding spheres and frustum culling.
- Room buttons slow walk with no teleport fallback.
- Tour race token.
- Homes preload in parallel.
- Walk pack on idle.
- Mobile bottom bar overflow fixed.

QA claimed in phone viewport:

- Fresh opening straight to tower.
- No overlay.
- Orbit and zoom.
- Floor 9 with all four flats.
- Flat 904 zoom in and out.
- WhatsApp enquiry dialog with exact flat and broker name.
- Owner view.
- Walk HUD, minimap and room buttons.
- Minimap tap movement.
- Master bedroom slow walk path.
- Sitout looking inside.
- Inside looking at sitout.
- Balcony looking inside.
- Core lobby.
- Day and night labels.
- Collision.
- Broker link.
- Console clean.
- No network 404s in tested viewport.

Visual defect caught before final delivery:

- Slab lines looked like a cage.
- Black diagonal sticks at the gate.
- Toy like yellow road line.
- Gate lamps wrong or unclear.

Muse fixed those before calling cleanup done. That was better than delivering the defect as final, but it also showed the first cleanup deploy had not passed visual QA.

### 27 December: Cleanup fix pass

Root causes and fixes:

Slab cage:

- Slab reveal strips were full perimeter rectangles extending past the tower footprint.
- Geometry removed entirely.
- Final state: `slabReveals=0`.
- Facade shader slab line softened.

Black gate sticks:

- They were not lamps.
- Kerb instanced mesh used vertex colours with no colour attribute.
- Kerbs rendered black.
- Instance colour fixed.
- Kerbs toned to mid concrete grey.
- Gate apron kerbs removed.

Balcony planter crowns:

- Same vertex colour bug fixed.
- Crown emissive reduced.

Plant and lamp offsets:

- StandingLamp node had baked offset.
- Plant01 had baked offset.
- Clones centred on their own footprints before placement.
- Lamp scale, brass and shade adjusted.

Ground paint:

- Desaturated.
- Road line changed to pale grey.

AC units:

- Emissive softened.

Proof rerun claimed:

- Sitout both ways.
- Opposite window.
- Balcony looking inside.
- Lobby.
- Night window.

Final cleanup state:

- Deployed to https://cheruvu-residences-demo.vercel.app/
- Local commit `9ca0c02`.
- Live `realism.js` verified to contain `slabReveals=0`.
- Nothing sent to a builder.
- Muse rated exterior about 6.5/10.
- Tej had not judged the cleanup version in the recorded context.

Remaining limits:

- Still reads as coded 3D at close facade distance.
- Not a real photo.
- Not builder final until Tej judges it.
- Standing lamp constructed geometry.
- Living and sitout floor can show warm wood tone from baked lightmap despite marble texture swap.
- Full floor correction needs lightmap rebake.
- Opposite flat proof strongest from balcony and facade cameras.
- Flat 904 geometry did not provide a clean inside near window opposite flat shot because north wall and curtain enclosed the view.
- Guided tour still exists and Tej preference is unconfirmed.

### 28 to 31 December 2026

No substantive Cheruvu demo build, acceptance or builder send was found in the reviewed records for 28 to 31 December.

Known state carried into 1 January:

- Cleanup version live.
- Tej verdict on cleanup not recorded.
- Website upgrade brief pending.
- Paid generation decision open.
- Nothing sent to any builder.
- Cozy Essence follow up blocked until Tej approves final clip, demo, recipient and caption.

Do not invent work for these dates.

### 1 January 2027: File inventory and GitHub upload

Tej asked where all project files were, what Muse had done, and whether the project was uploaded to GitHub or stored elsewhere. He wanted the inventory to plan giving it to Claude.

Inventory result:

- Main project local folder had 302 files.
- About 35.9 MB excluding Git history.
- Latest local commit was `9ca0c02`.
- Newest proof screenshots were untracked.
- Live demo was on Vercel.
- No GitHub remote existed.
- No Cheruvu repository was found under TejTalin.
- Other proof folders were much larger and separate.
- Older versions were under separate demo folders.
- Business and sales files were separate.
- Original uploads were separate.

Tej then asked Muse to create a GitHub repository, upload proper files for the linked live version, organise files properly, exclude duplicates and unwanted things, and attach the live link to the repository.

Clean export prepared:

- 242 files.
- Proof screenshots excluded.
- Older versions excluded.
- Duplicate project copies excluded.
- Sales documents excluded.
- Large Blender and GLB experiment folders excluded.
- README included live link.
- `.gitignore` included.

GitHub connector again blocked repository creation with integration permission error. Connector snapshot route was also unsuitable for binary image and model assets.

Muse used GitHub in the browser. Tej signed in through the secure flow and supplied the email code. Private repository was created:

https://github.com/TejTalin/cheruvu-residences-demo

Repository description:

> Interactive Cheruvu Residences sales demo. Live: https://cheruvu-residences-demo.vercel.app/

Upload route:

- Clean zip uploaded into GitHub Codespaces.
- Contents unzipped into repository root.
- Zip itself removed before commit.
- All 242 files committed to `main`.
- Commit message: `Add Cheruvu Residences demo`.
- Commit: `3c04077`.

Codespaces complication:

- Codespaces could not be created on an empty repository.
- Blank template Codespace did not have write access to the repository.
- Temporary placeholder README was created to enable a repository Codespace.
- It was overwritten by the real README and amended into the single final commit.
- Final history contains one commit with all 242 files.

Verification:

- Repository private at upload verification. Tej later asked for it to be made public on 1 January 2027, and the repository page was verified as public after the change.
- `main` exists.
- One initial commit.
- Folders present: `model`, `props`, `tex`, `vendor`.
- Root files include README, `.gitignore`, `index.html` and JavaScript files.
- Rendered README showed live demo link.
- GitHub connector read verification confirmed repository, privacy, branch, description and commit.

## 10. Version and proof inventory

| Version or proof | Link or location | What it was | Tej verdict | Status |
|---|---|---|---|---|
| Claude Blender foundation | Local original project | Tower, lake, roads, trees, city, lobby, living, terrace, floor and flat selection, walk, day and night | Foundation useful, finish coded and shallow | Base history |
| Painted v1 | Older local demo folder | Dusk grade, mist, glow, film grade, guided journey | Nothing changed much | Rejected |
| Stronger realism v2 | Older local demo folder | Added props, lived in facade, richer living and balcony | Fancy decoration, same blocks, random boxes | Rejected |
| Minecraft HD | Older local demo folder | Removed decoration, shader material light layer, logic fixes | Look great better, still tuning | Accepted base |
| Final real scene theatre | Older local demo folder | Repainted hero scenes, scene theatre, 360 lobby and dining | Worse than PPT, viewing worse, nothing changed | Rejected |
| Bedroom 360 test | Older local demo folder | Exact reference bedroom as anchor panorama | Direction better | Proof only |
| Kaggle SDXL 360 v1 | Private Kaggle notebook | Text to panorama bedroom | Production fail reported | Rejected route |
| Kaggle SDXL 360 v2 | Private Kaggle notebook | Seed sweep, seam repair, ControlNet attempt | Still production fail | Rejected route |
| Complete integrated demo | Older local demo folder | HD default plus room panoramas across 56 flats | Not accepted as final | Superseded |
| Five Kaggle rooms integrated | Older local demo folder | Bedroom, living, balcony, bedroom 2 and dining reused | Not final output | Rejected |
| Blender bedroom proofs | Local Blender folder | Solid object photo wrapped bedroom | Not matching photo, still Minecraft | Rejected |
| Gemini bedroom views | Local image files | Left, right and back photographic views | Direction useful, not a room | Source plates |
| Gemini bedroom bathroom viewer | https://cheruvu-bedroom-demo.vercel.app/ | Stitched image plates plus guided rail | Still not proper | Hosted proof only |
| Whole Cheruvu hosted demo | https://cheruvu-residences-demo.vercel.app/ | Tower, flat, walk and sales shell | Flow initially broken badly | Main project |
| Reel techniques pass | Main live demo | Shader and graphics techniques | Not much difference, still coded | Incorporated but insufficient |
| Blender asset proof | https://cheruvu-asset-proof.vercel.app/ | Scanned living corner assets | Blank first, then good but missing real feeling and finish | Proof only |
| Constructed splat proof | https://cheruvu-splat-proof.vercel.app/ | Depth derived constructed splats plus GLB fallback | Chose GLB instead | Rejected route for now |
| Whole flat GLB proof | https://cheruvu-flat-glb-proof.vercel.app/ | High texture GLB whole flat | 5/10, still coded | Proof only |
| Main cleanup first deploy | Main live demo | Realism, opposite flat, sitout, slideshow removal, props | Not judged, Muse caught cage and sticks | Superseded same night |
| Main cleanup fix deploy | Main live demo | Cage, sticks, paint and offsets fixed | Tej verdict not recorded | Current live runtime |
| GitHub clean runtime | https://github.com/TejTalin/cheruvu-residences-demo | 242 file organised runtime | Upload requested by Tej | Current handoff repo |

## 11. Mistakes and root causes

### Visual realism mistakes

Decoration over coded blocks:

- Seen in painted v1, v2, reel techniques pass and parts of cleanup.
- Shader detail, lines, planters, AC units and road markings were added over geometry that still read coded.
- Tej repeatedly said not much difference or still coded.
- Addressed through scanned assets, high texture GLB, softer finish and exterior detail.
- Still unresolved at close facade and constructed furniture level.

Blender objects did not match reference:

- Smooth pillows, flat sheet, spiky plant, mottled rug and weak floor reflection.
- Tej said it needed to be same as photo and still looked Minecraft.
- Addressed through route research, scanned assets, GLB proof and Gemini plates.
- No free Blender version matched the reference.

Wrong asset style:

- Vintage ornate sofa instead of modern Indian family sofa.
- Orange desk arm lamp instead of standing lamp.
- Constructed standing lamp.
- Abstract pooja idol.
- Soft ball flowers.
- Plain art.
- Blocky kitchen cabinets.
- Simple balcony hedges and city.

Overcompression for web:

- Asset proof decimated geometry and reduced textures.
- Browser version was much less clear than source renders.
- Tej said good but missing real feeling, clarity and finish.
- High texture GLB improved clarity.
- Phone performance versus clarity tradeoff remains untested on a real device.

Constructed splat dot texture:

- Floor and wall showed dot texture at angles.
- Less solid than GLB.
- Tej chose GLB.

Slab cage, black sticks and toy road paint:

- Slab reveals formed cage like lines.
- Kerbs rendered black due vertex colour bug.
- Yellow road line too saturated.
- AC and planter emissive too strong.
- Plant and lamp baked offsets misplaced clones.
- Fixed in cleanup fix pass according to Muse screenshot QA.

### Generated image consistency mistakes

Kaggle duplicate objects:

- Duplicate wardrobe and door.
- Floating panel.
- Seam and pole defects.
- Addressed through skeleton and reference changes.
- ERP poles, burnt highlights, reuse and hotspot mismatch remained.

Gemini room reinvention:

- Wardrobe, chair, bed, rug, WC, vanity, window, reflections and fittings changed between angles.
- Addressed through contact sheet audit, retakes and reference chaining research.
- Improved but still rejected.
- Generated plates are beauty layers, not spatial truth.

Repeated views pretending to be different angles:

- Bedroom front, right and left repeated almost same view.
- Retake improved it.
- Slight scale and chair drift remained.

Hotspots not matching generated doors:

- Integrated panoramas could have navigation inconsistent with generated door positions.
- No complete fix recorded in that superseded version.
- Warning for any future plate route.

### Interaction and flow mistakes

Hosting broke easy flow:

- Intro film hid tower.
- Flat click crashed.
- Collision mask broke minimap and WASD.
- Tej said he could not walk and Muse had messed it up very badly.
- Addressed by restoring tower first flow and retesting.

Slideshow removal left broken dead code:

- Removed UI but left broken film functions, DOM references, CSS, canvas and import.
- Addressed by deleting dead film code cleanly.

Room button teleport fallback:

- Route failure directly assigned walker position.
- Addressed by removing teleport fallback.

Tour and walk async race:

- Ending tour during load could strand phone user in walk.
- Addressed with tour race token.

Guided tour ambiguity:

- Tour cuts cameras and teleports in two steps.
- Conflicts with slow walk rule.
- Needs Tej decision.

### Rendering and culling mistakes

Opposite flat blocked by duplicate shell:

- `setWalkFlat` existed but was never called with walked flat box.
- Addressed by calling it in `startWalk` and hiding only current flat shell.

Painted glass hid real opposite rooms:

- Interior mapping and curtain hash too strong during walk.
- Addressed by fading mapping near camera and capping curtain alpha.
- Inside near window proof remains limited by flat 904 geometry.

Sitout inside did not render:

- Culling and keep zone logic did not preserve interior correctly from sitout.
- Addressed with sitout and balcony keep zones and both direction screenshots.

Facade shader normal bug:

- View space normal used as world normal.
- Addressed with world normal varying.

Props pop in and false counts:

- Async GLB load after tower interactive.
- Counts set before successful placement.
- Addressed with fade in, bounding spheres, frustum culling and organised placement.
- Real phone first arrival pop in still needs verification.

Blank asset proof page:

- Wrong zero padded split GLB filenames.
- Addressed by fixing filenames and adding loading or error states.
- Live link smoke test is mandatory before delivery.

### Performance and loading mistakes

First click loading delays:

- Homes loaded only on first floor click.
- Hero flat files loaded sequentially.
- Addressed with parallel preload and idle walk pack loading.

Phone performance unproven:

- Repeated across complete demo, Gemini viewer, whole flat GLB and main cleanup.
- Headless phone viewport is not real phone frame rate.
- Still unresolved.

Excess lights and animation loops:

- Multiple point lights and permanent animation loops were identified.
- Props limited to maximum three real point lights in cleanup.
- Total light count and idle loop cost should be verified before further visual work.

### Process and communication mistakes

Calling versions final too early:

- Complete demo, bedroom bathroom viewer and cleanup first deploy were presented before Tej judgement or before visual defects were caught.
- Correction: use proof, base or stage until Tej judges integrated product in browser and phone view.

Separate assets treated as progress:

- Kaggle rooms in notebook.
- Gemini views before integration.
- Large proof folders separate from main demo.
- Proof screenshots untracked while Git history looked cleaner than folder.
- Correction: integrate before delivery and state exactly what is inside the deliverable.

QA checked screenshots, not transitions:

- Missed sitout looking inside.
- Missed opposite flat from inside near window.
- Missed blank live asset proof.
- Missed flow after hosting.
- Missed object shifts until Tej pointed them out.
- Correction: test thresholds both ways, live link first and object logic angle to angle.

Progress percentages without checklist:

- Muse repeatedly gave percentages during overnight work.
- They were estimates without visible done and remaining items.
- Correction: report done, remaining and blocker. Do not invent percentage confidence.

Free tool claims not checked deeply enough at first:

- Free Higgsfield shell still needed paid Muapi generation.
- Groq key could not power image or video generation.
- Open Higgsfield only accepted Muapi key.
- Digital Twins course and platform were not free routes.
- Correction: verify provider model type, wrapper inputs, output format, quota, commercial licence and actual payable cost before proposing a route.

GitHub connector limitations discovered late:

- Connector could not create repository.
- Snapshot push unsuitable for binary assets.
- Browser sign in initially failed.
- Codespaces could not start from empty repository without placeholder.
- Addressed through browser sign in, private repo creation, Codespaces unzip, commit, push and connector read verification.

Split packages and manual setup friction:

- Tej repeatedly downloaded split zips, merged folders, ran local server and diagnosed directory listing or port problems.
- Correction: hand over one easy viewing route, preferably one live link. If zip is necessary, make it one complete folder with plain run steps and verify from clean unzip.

Stale business assumptions:

- Likith partner assumption corrected to solo.
- Pricing corrected to ₹75,000 for first five.
- Aadhaar eSign assumption corrected because OTPs go to Tej's father.
- Aniva right person corrected.
- Sales account route corrected to right person first.
- Correction: reconfirm partner, price, signer, recipient and approval gate before acting.

Research claims with more confidence than verification justified:

- Competitor names, capabilities and prices.
- Lead counts and project status.
- RERA promoter matches.
- OC, possession and unsold inventory.
- Right person roles and public numbers.
- Model licence and hardware claims.
- Market pricing.
- Correction: state source, date, exact count and what remains unchecked.

Builder send readiness claimed too early:

- Cozy captions and sending instructions were prepared before Tej accepted a demo.
- Correction: nothing goes to a builder without Tej approving exact version, exact recipient and exact message.

## 12. Repeated failure patterns and approximate counts

Counts below are approximate occurrences across distinct versions or routes in the reviewed history. They are warnings, not statistical measurements.

### Still coded visual ceiling

Approximate occurrences: at least six routes or versions.

Seen in integrated Kaggle demo, Blender bedroom proofs, reel techniques pass, asset proof close clarity, whole flat GLB proof and cleanup exterior.

Root causes: constructed geometry, weak cloth modelling, texture compression, wrong asset style, shader decoration over weak objects and lighting or material finish below reference.

Warning: do not promise photorealism from code or GLB alone. Prove one hero view against reference first.

### Object logic shifts between angles

Approximate occurrences: three generation systems.

Seen in Kaggle duplicates, Gemini bedroom drift, Gemini bathroom drift and hotspot door mismatch.

Root cause: independent generation without locked 3D coordinates.

Warning: every generated view needs object by object continuity audit.

### Premature final or delivery before Tej judgement

Approximate occurrences: at least four.

Seen in complete demo, bedroom bathroom viewer, rebuilt viewer, asset proof blank page and cleanup first deploy.

Warning: never call a version final, ready or perfect before Tej judges the integrated live product.

### Flow regression after hosting or feature removal

Approximate occurrences: three.

Seen in whole project hosting, 360 removal and slideshow removal.

Warning: preserve and retest exact easy flow after every structural change.

### QA missed first view or threshold failure

Approximate occurrences: at least four.

Seen in asset proof blank page, sitout inside, opposite flat, Gemini contact sheet logic and cleanup cage or sticks.

Warning: test live first view, sitout, balcony, doorway, window and opposite flat from both sides before delivery.

### Asset style or identity mismatch

Approximate occurrences: at least five.

Seen in vintage sofa, orange desk lamp, constructed standing lamp, abstract pooja idol, soft ball flowers, plain art, blocky cabinets and simple city.

Warning: audit objects, not surfaces. Name which objects are scanned, constructed or flat images.

### Free route was not actually free or capable

Approximate occurrences: four.

Seen in free Higgsfield shell, Groq key, Open Higgsfield and Digital Twins.

Warning: verify capability and payable cost before building around a tool.

### Separate proof not integrated into product

Approximate occurrences: at least four.

Seen in Kaggle rooms, Gemini plates, asset or splat or whole flat proofs and proof screenshots outside clean runtime.

Warning: a separate proof is not the product. Integrate it or label it proof only.

### Phone performance claimed without device test

Approximate occurrences: at least four versions.

Seen in complete demo, Gemini viewer, whole flat GLB and main cleanup.

Warning: headless phone viewport is not a real phone FPS test.

### Progress estimates without grounded checklist

Approximate occurrences: many messages during whole flat and cleanup work.

Warning: use done, remaining and blocker lists, not invented percentages.

### Split package delivery friction

Approximate occurrences: repeated across painted, v2, HD and final versions.

Warning: one live link or one complete package. Do not make Tej assemble the product.

## 13. What was excluded from GitHub and why

Excluded from the clean GitHub repository:

- Local proof folder with screenshots, contact sheets and QA JSON.
  - Excluded because QA evidence is not runtime code.
- Older demo versions.
  - Painted, v2, HD, final, complete and bedroom test versions.
  - Excluded to avoid duplicate project copies and confusion about current version.
- Bedroom and bathroom image plate demo.
  - Separate rejected proof, not main building demo.
- Blender bedroom iterations.
  - Separate experiments, not runtime source for live main demo.
- Blender asset proof.
  - Large local source experiment, about 555 MB.
- Constructed splat and high texture GLB proof.
  - Large local proof folder, about 197 MB.
- Whole flat GLB proof.
  - Large local proof folder, about 729 MB.
  - Tej rated it 5/10 and did not approve it as main route.
- Builder sales documents.
  - Leads, pitch, WhatsApp scripts, agreement template and research.
  - Excluded because this repository is the demo code handoff, not sales operations.
- Original uploads and reference files.
  - Original Cheruvu zip, texture zip, reference images and guide material.
  - Excluded because they are source or reference material, not clean runtime files.
- Zip deliverables.
  - Excluded to avoid duplicate copies of the same project.

The clean repository is intentionally only the current live runtime version plus this handoff README.

## 14. Known defects and limitations still open

Visual quality:

- Exterior improved but still reads coded at close facade distance.
- Muse rated cleanup exterior about 6.5/10.
- Tej verdict on cleanup not recorded.
- Not photoreal.
- Must not be called final, perfect or send ready.
- Standing lamp constructed geometry and coded close up.
- Some furniture and interior objects still read constructed close up.
- Living and sitout floor can show warm wood tone from baked lightmap.
- Full floor correction needs lightmap rebake.
- Opposite flat proof strongest from balcony and facade cameras.
- Flat 904 geometry does not provide clean inside near window opposite flat shot.
- Guided tour still exists, but Tej preference is unconfirmed.

Product and data:

- Availability, price, owner analytics and some location content are sample or illustrative.
- WhatsApp and phone numbers are empty.
- Owner view has no backend or persistent analytics.
- No CRM, lead storage, login, payment, booking or inventory system.
- Builder must confirm price, carpet area, RERA, availability, WhatsApp number and legal claims before client use.
- Resident parking copy itself indicates incomplete parking logic and is not a finished sales claim.

Technical:

- Code is dense and partly hand minified, especially `app.js`, `walk.js`, `rooms.js`, `ext.js` and `life.js`.
- Shader patching is extensive and fragile.
- Circular imports exist between modules.
- Global QA hooks exist.
- No TypeScript, build system, tests or linting.
- Model JSON files are opaque packed GLB data.
- Original Blender source for main tower is not in this repository.
- Performance is heavy, about 1.49 million to 1.65 million triangles in tested views, with 227 to 354 draw calls.
- Real phone frame rate and drag feel not fully device proven.
- Adaptive pixel ratio helps, but low end phones may still struggle.
- Google Fonts is external.
- CDN fallback exists if browser lacks `DecompressionStream`.
- Duplicate looking textures exist by filename because dynamic lookup expects them.
- Prop GLB is split into 20 parts. Renaming, reordering or deleting any part breaks plant and lamp loading.

Business and outreach:

- Nothing sent to any builder.
- Cozy Essence follow up remains open.
- Final clip, demo, recipient and caption not approved.
- No meeting fixed from demo.
- No builder advance collected.
- Payment and tax structure needs written terms and CA confirmation before advance.
- Lead list needs direct RERA and inventory rechecks before outreach.
- Dashboard and chatbot are proposals, not finished products.
- Villa layout and commercial office demos not started.

Route decision:

- Paid Higgsfield, Muapi or fal type generation not approved.
- Free Gemini consistency limits unresolved.
- Kaggle route weaker and superseded.
- Constructed splat route rejected in favour of GLB.
- True sample flat Gaussian splat not attempted.
- Website upgrade brief still pending Tej explanation.

## 15. Paid generation decision

Muse concluded free GLB and code alone are unlikely to reach Tej's reference quality.

Missing layer is Higgsfield type generation:

- Locked view photoreal repainting.
- Movement between real start and end frames.
- Blender or GLB as skeleton, camera, exact flat selection and sales shell.

Tej approved:

- Kaggle free route.
- Blender installation and proofs.
- Gemini browser connection and bedroom proof.
- Hosting proofs on Vercel.
- Blender asset proof.
- High texture GLB whole flat proof.
- Main project cleanup.
- GitHub repository creation and upload.

Tej did not approve:

- Muapi account.
- Muapi API key.
- Muapi spend.
- Higgsfield spend.
- fal.
- Modal.
- Meshy.
- FurniMesh.
- Digital Twins course.
- Digital Twins platform.
- Any paid generation account or top up.

Historical pricing figures from the chat are unverified and must be checked again before use.

If Tej later approves paid generation, prove one living room or flat journey first:

1. Locked camera views from existing geometry.
2. Reference chaining.
3. Object logic audit angle to angle.
4. Real start and end frames.
5. Slow movement.
6. Exact flat selection preserved.
7. WhatsApp enquiry preserved.
8. Broker sharing preserved.
9. Owner dashboard preserved.
10. Tej judges in browser and phone view against reference and father test before scaling.

## 16. Rules Claude must follow before changing anything

1. Run the current version first. Serve the repository over HTTP and check the live flow before editing.
2. Preserve the easy viewing flow exactly.
3. Do not migrate engine or language without Tej explicit approval.
4. Keep vanilla JavaScript ES modules and Three.js r160 WebGL2 for now.
5. Do not call any version final, ready or perfect before Tej judges it in browser and phone view.
6. Apply the father test.
7. Check thresholds both ways: sitout, balcony, doorway, window, lobby, corridor and core.
8. Confirm interior, opposite flat and scenery render with objects in the same place from each angle.
9. Do not break `setWalkFlat`. It hides only the walked flat tower shell while keeping sitout and balcony zones rendered.
10. Do not reintroduce slab reveal geometry.
11. Do not remove prop centring in `realism.js`.
12. Do not delete duplicate looking textures blindly.
13. Do not rename model, texture or prop files casually.
14. Only reuse approved GLB props: plants and standing lamps.
15. Do not import whole flat GLB or unrelated proof assets into main demo without Tej approval.
16. No wooden flooring inside flats.
17. Keep interiors normal Indian family home style.
18. Treat all sales data as sample until builder confirmed.
19. Prove one hero view before scaling.
20. Compare proof beside reference at same camera angle.
21. Check proof in browser and phone size, not only render still.
22. Stop scaling when proof misses reference. Change route or say route cannot reach it.
23. State route, cost, licence, account and spend needs before building.
24. No new paid generation account, API key or spend without Tej explicit approval.
25. Do not send anything to a builder. Tej must approve exact version and exact message.
26. Keep repository clean. Do not add proof screenshots, older demo copies, giant Blender sources, zip duplicates or sales documents unless Tej explicitly asks.
27. Do not share or copy the Omnya guide. Method only.
28. Do not describe standing lamp as scanned.
29. Do not describe constructed splat proof as trained Gaussian splatting.
30. Do not claim phone performance from headless QA.
31. Do not claim free Higgsfield.
32. Do not treat Muse ratings as Tej ratings.
33. Do not treat progress percentages as data.
34. Report done, remaining and blocker instead of invented percentages.
35. Verify live link first view before delivery.

## 17. Verification checklist after every change

Check all of these after every meaningful change:

- Fresh opening straight to tower.
- No slideshow or presentation overlay.
- Tower orbit.
- Tower zoom.
- Floor selection.
- All four flats visible on selected floor.
- Flat click zoom in.
- Back or floor click zoom out.
- Walk start at door.
- Walk HUD.
- Minimap visible.
- Minimap tap slow movement.
- Room button slow walk.
- No teleport fallback.
- Living room.
- Dining.
- Master bedroom.
- Bedroom 2.
- Bathroom.
- Balcony.
- Sitout looking inside.
- Inside looking at sitout.
- Balcony looking inside.
- Opposite flat through window.
- Lobby.
- Corridor.
- Core.
- Day view.
- Night view.
- WhatsApp enquiry dialog.
- Exact flat number in enquiry.
- Broker parameter in enquiry.
- Broker deep link.
- Owner view.
- Mobile viewport.
- Bottom bar fit.
- Console errors.
- Network 404s.
- Missing textures.
- Plant and lamp placement.
- Triangle count.
- Draw call count.
- Texture count.
- Real phone frame rate when device testing is available.

## 18. Final instruction to Claude

Do not repeat the failed pattern of adding decoration, grading, shader detail or generated pictures over coded geometry and calling it realism.

Start from the current clean runtime. Preserve the easy flow. Prove one hero view against Tej's reference. Audit every visible object. Check thresholds both ways. Keep the father test in front of every decision. Name defects honestly. Do not scale a route that still reads coded. Do not send anything to a builder until Tej approves the exact version and exact message.

Current live demo: https://cheruvu-residences-demo.vercel.app/

Current public repository: https://github.com/TejTalin/cheruvu-residences-demo
