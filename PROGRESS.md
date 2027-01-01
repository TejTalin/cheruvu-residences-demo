# Round 2: photographed homes (started 1 January 2027, 14:07 IST)

Brief: `ROUND2.md` in Tej's Downloads (not committed). Blender sources: `/Users/Talin/Projects/cheruvu-blend` (outside the repo): `scripts/lib.py` helpers, `scripts/b904.py` builds flat 904, `scripts/ext.py` lake, trees and city, `scripts/render.py` stills and cube faces, `scripts/tiles.py` cuts tiles for the site.

Site part: `photo.js` (photo view overlay), `photo/photo.json` (viewpoints), `photo/<flat>/<room>/<level>/<face>_<i>_<j>.jpg`.

| Step | State |
|---|---|
| 904 living, first still and panorama in the site | 14:30, shown to Tej |
| All four flats of floor 9 modelled and furnished | built 15:42, every room test-rendered small; faults found are fixed in the scripts |
| 904 final pictures, room by room | running since 16:51 (`job2.sh 904`): 360 views first, then stills |
| 901, 902, 903 final pictures | next (`job2.sh 901` and so on) |
| City outside | replaced 16:53: own houses with slabs, balconies, tanks, AC units; traffic keeping left, autos, scooters with riders, people on footpaths and the lake walk (`scripts/ext.py`, `vehicles.py`, `people.py`) |
| Tower on its site in Blender (`scripts/tower.py`) | planted beds, hedges, people, cars and gate in place 16:57. Weak: plain sky, flat grass, facade too clean, leaves on near trees too large. Night version not tried |
| Other floors, exterior and life, live view re-bake, defect hunt, report | not started |

Power: the Mac ran on battery from the start of round 2 and was at 6% at 17:01. If it switched off, start again with the line below; the picture being made at that moment is lost, nothing else.

How to resume after a stop: `bash /Users/Talin/Projects/cheruvu-blend/job2.sh 904` skips every finished face and still, publishes each room into `photo/`, and can be rerun any time. One render at a time (`scripts/rb` holds a lock): two at once run out of graphics memory on this 8 GB Mac.

Schemes: 901 pale oak, terracotta and deep teal. 902 honey ash, warm grey, sage and black lines. 903 teak, maroon, navy, bottle green and brass. 904 walnut, ivory marble, rust and mustard.

Decisions
- Sun: 14 January, 8:10 AM, azimuth 119.8, elevation 16.9 (true for Hyderabad). The sky is a physical sky model set to the same sun, not a downloaded sky picture.
- Ivory marble and the rug, painting and ikat patterns are made by code for this project; fabrics, leather and wood use Poly Haven scans.
- Rooms are rendered with empty windows; the view is a separate cube picture per flat and floor (`photo/sky/<flat>_<floor>`). One set of room pictures can then serve every floor. Cost: in the 360 view the glass itself shows no reflections; the stills keep them.
- Resolution is below the brief for now: 2048 px faces for living, dining, kitchen, master, sit-out and balcony, 1024 px elsewhere, stills 2560 x 1440. The brief asks for 4096 and 7680 x 4320. This Mac has 8 GB of memory and starts swapping at 2048.
- Master bed in 904 stays under the window, as the plan draws it.
- Window view in stills is pulled down about 1.2 stops, as in an exposure-blended property photograph.
- Lamps are soft spot and area lights, not IES files yet.

Older log follows.

# Overnight realism run: progress

Branch `overnight-realism`. Concept demo with sample data. Read this first after any stop.
See also `DESIGN.md` (one-page direction), `ASSETS.md` (licence log). Bakes, test scripts and pictures are outside the repo in `cheruvu-tools`.

"Checked" below means on this Mac, in headless Chrome. Nothing has been tried on a real phone.

## Audit faults
| No. | Fault | State |
|---|---|---|
| 1 | Floating AC units and planters | Fixed. Removed, not re-placed: the building already has AC ledges |
| 2 | Balcony and sit-out buttons never loaded the flat | Fixed. They open the real walk |
| 3 | Striped floor seen from the balcony | Fixed. Old curtain, glass and rail copies were drawn over the new ones; contact shading also striped at distance |
| 4 | Bathrooms | Fixed. New fittings and light in all four types |
| 5 | Burnt patches | Fixed. All four types have new day and evening light |
| 6 | Spiky plants | Fixed in all four types |
| 7 | Furniture off also removed toilets and kitchen | Fixed. Empty and semi-furnished rooms have their own light |
| 8 | Dry rooms, weak contact shadows | Improved: new baked light in every flat and the corridor |
| 9 | Facade windows like stickers | Improved. Still simple from very close |
| 10, 15 | Grey blocks and dark far city | Fixed. A random block city in `reel.js` drew them. Distant buildings are still simple shapes |
| 11, 12 | Tree in the court, raised parking marks | Fixed |
| 13 | Cars overlap, crude vehicles | New autos, scooters, buses and car glass. Overlap mostly fixed: 13 pairs in 100 samples, all at junctions |
| 14 | Lake edge | Reeds, lily pads, stones, egrets and boats added |
| 16 | Bare plots | Patchy grass added, still plain |
| 17, 18 | Kitchen, pooja and Bedroom 2 buttons | Fixed. All 39 room buttons walk to the right room |
| 19 | Slow inside | 904 living about 41 fps here, was 11 |
| 20 | Shop fronts | Fixed. Telugu and English signs, awnings, shutters |
| 21 | Repeated heavy trees | Fixed. Four kinds; 406 trees that grew inside buildings removed, 433 made smaller |
| 22 | Stick people | Improved. Proper figures, still simple |
| 23, 24, 25 | Rear walls, roof, stilt props | Improved |
| 26 | Washed-out morning | Fixed |
| 27 | Shimmer on thin lines | Measured with tiny camera moves: under 0.07% of pixels flicker at laptop and phone sizes |
| 28, 29, 30, 31, 36, 37 | Layout, menu, labels, flat colours | No overlap at the eight sizes tested |
| 32 | WhatsApp number | Empty on purpose: `PROJECT.whatsapp` in `app.js` |
| 33 | Vercel Hobby plan | Non-commercial. Needs Tej before any sale |
| 34 | Price, carpet area, RERA | Sample fields, marked sample |
| 35 | Owner view open to all | `?owner=0` on a link, or `ownerView:false` |
| 38 | Slab fridge | Replaced with a two-door model |
| 39 | Oversized lamp and plant in 901 | Plant replaced. Lamp shade measures 40 cm; it only fills the view from right behind it |
| 40 | Location distances | Corrected against OpenStreetMap |
| 41 | Cut-off lists, lift label | No cut-off found at the sizes tested |

## Also found and fixed
- Hairline gaps where wall pieces met, in all four types. One thin line beside the 901 kitchen window remains.
- Grey smears on wall ends in 904.
- Outdoor-lit strip of wall above the balcony doors in 901 (blue by day, peach at sunset).
- Shared corridor: its floor was covered by an outdoor-lit copy (blue by day, split colours at night). Now ivory marble, old planters gone, 904 entrance lit in the evening.
- 904 staff room and its toilet were black in the evening and blank white by day. Lit.
- Holes in 904's cushions, sofas and bedding closed; smudges on 904's wardrobes evened out.
- Sideways phone: the floor stepper touched the Rooms button. Lined up.
- Indoors, scenery outside the view is no longer drawn. Phone mode: 904 from 1.95 to 1.39 million triangles in all; the flats alone are 343,000 (904), 122,000, 114,000 and 118,000.
- Pooja arrivals faced away from the mandir; 903 bathroom arrival faced a wall.

## Buyer tools
Sun, facing, view from this floor, compare, share, furniture fit, sales-office mode and owner view are in.

## Coverage
| Sweep | Checked | Failed |
|---|---|---|
| Floor 9, each type: living, master, kitchen x 6 times x 5 weathers x 3 furnishings | 1,080 | 0 |
| Exterior: 16 viewpoints x 6 times x 5 weathers | 480 | 0 |
| All 56 flats, every room, afternoon, clear, furnished | 1,120 | 13 flagged dark: Dress 1 in 903-type flats. Looked at it on floor 9 in the final pictures and on other floors earlier: readable, dark wardrobe wood |
| Room buttons, floor 9 | 39 | 0 |
| Layout at 8 sizes x 6 views | 48 | 0 |
| Every flat x every room x every time x weather x furnishing x screen | Not checked | |
| Real phone | Not checked | |

Final retest, 1 January 2027, 8:50 to 9:06 AM: all rows above were run again on the final rooms and models. After the last change (one line of button spacing) the layout, room buttons, buyer tools, owner view and console checks were run once more. Also: every room reachable on foot in all four types, 11 of 11 buyer-tool checks, owner view opens and closes and is hidden by `?owner=0`, no console errors, and 178 new pictures (every room, day and evening, plus outside) looked at. The `play`, `street` and `lobby` picture cameras sit inside trees or the building, so they prove nothing.

These sweeps measure the picture for black, burnt or flat areas. They do not replace looking.

## Decisions
- `reel.js` haze rings, random city and light-shaft sheets removed: they caused faults 10 and 15 and upright bars at dawn.
- The preview link needs a Vercel sign-in. That is a security setting, so it was left as it is.
- Balcony and sit-out now have separate buttons in the walk.
- "Watch this home" video was not built: faults came first.
- Sun patches are baked into the rooms, so they stay faintly visible on cloudy days.

### 18:45, 1 Jan: light changed, all floor 9 pictures being remade
- The targets are lit by a low sun. My first set used 8:12 on 14 January and read as dusk. Now: 5 April 2027, true Hyderabad sun; east flats 902 and 904 at 6:40 (sunrise over the lake), west flats 901 and 903 at 18:00 (sunset). Settings in `scripts/light.sh`.
- Lamps weaker in the rooms the sun reaches, full in the rooms it does not. Downlights use a photometric (IES) web made for this project.
- Fixed in the shared shell and kit, so in all four flats: wall pieces over doors and windows stood 15 mm proud and could be seen through; light slits beside closed doors; slit at the end of the 904 TV wall; blotchy steel; dark shower glass; washing hanging in front of the lens; shelves across the lounge TV.
- Resume: `bash /Users/Talin/Projects/cheruvu-blend/runall.sh` (skips finished pictures).
- Dusk and sunrise views of the whole building work in `scripts/tower.py` (`night=1`, `hr=`).
