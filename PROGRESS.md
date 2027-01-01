# Overnight realism run: progress

Branch `overnight-realism`. Concept demo with sample data. Read this first after any stop.
See also `DESIGN.md` (one-page direction), `ASSETS.md` (licence log). Bakes, test scripts and pictures are outside the repo in `cheruvu-tools`.

"Checked" below means on this Mac, in headless Chrome. Nothing has been tried on a real phone.

## Audit faults
| No. | Fault | State |
|---|---|---|
| 1 | Floating AC units and planters | Fixed. Removed, not re-placed: the building already has AC ledges |
| 2 | Balcony and sit-out buttons never loaded the flat | Fixed. They open the real walk |
| 3 | Striped floor seen from the balcony | To recheck |
| 4 | Bathrooms | Rebuilt fittings and light. To recheck in the new light |
| 5 | Burnt patches | Fixed in 904 and 901. 902 and 903 wait for their light |
| 6 | Spiky plants | Fixed in all four types |
| 7 | Furniture off also removed toilets and kitchen | Fixed |
| 8 | Dry rooms, weak contact shadows | New light in 904, 901 and the corridor. 902 and 903 baking |
| 10, 15 | Grey blocks and dark far city | Fixed. A random block city in `reel.js` drew them, now removed |
| 11, 12 | Tree in the court, raised parking marks | Fixed |
| 13 | Cars overlap | Mostly fixed: 10 overlapping pairs in 100 samples. Car shapes are still simple |
| 14 | Lake edge | Reeds, lily pads, stones, egrets and boats added |
| 16 | Bare plots | Patchy grass added, still plain |
| 17, 18 | Kitchen, pooja and Bedroom 2 buttons | Fixed. Every room button walks there in 901 and 904; 902 and 903 running |
| 19 | Slow inside | 904 living about 41 fps here, was 11. 28.4 MB uncompressed from the local server |
| 26 | Washed-out morning | Fixed |
| 28, 29, 31, 36, 37 | Layout, menu, labels | No overlap at the eight sizes tested |
| 32 | WhatsApp number | Empty on purpose, configurable |
| 34 | Price, carpet area, RERA | Sample fields, marked sample |
| 9, 20, 21, 22, 23, 24, 25, 27, 30, 35, 38, 39, 40, 41 | | To recheck one by one before the report |

## Buyer tools
Sun, facing, view from this floor, compare, share, furniture fit, sales-office mode and owner view are in. The click test passed 11 of 11.

## Coverage so far
| Sweep | Checked | Failed |
|---|---|---|
| 904: 3 rooms x 6 times x 5 weathers x 3 furnishings | 270 | 0 |
| Exterior: 13 viewpoints x 6 times x 5 weathers | 390 | 3 flagged dark, play area, not yet looked at |
| All 56 flats, every room | Not checked yet | |

These sweeps measure the picture for black, burnt or flat areas. They do not replace looking.

## Decisions
- `reel.js` haze rings, random city and light-shaft sheets removed: they caused faults 10 and 15 and upright bars at dawn.
- The preview link needs a Vercel sign-in. That is a security setting, so it was left as it is.
- Balcony and sit-out now have separate buttons in the walk.
