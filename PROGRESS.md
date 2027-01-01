# Overnight realism run: progress

Branch `overnight-realism`. Concept demo with sample data. Read this first after any stop.

## Done and checked on this Mac
- Removed AC units and planters that were placed at guessed positions and hung in the air.
- Removed the extra dashes, kerb blocks, bay lines and speed breaker that crossed the real parking bays. Removed indoor lamps and pots from the driveway.
- All six Balcony and Sit-out buttons (flats 901 to 904) now open the real walk, so the finished flat is there when you turn round.
- "Tower" and "Back to the flat" are now two separate buttons.
- Furnished, Semi and Empty modes in the flat view and the walk. Doors, toilets and the kitchen platform always stay. The walk map opens up where furniture is removed.
- Menu button, folding panels, zoom slider with plus and minus, and a scale bar. No overlaps, cut-off parts or small buttons found at 360, 390, 768 and 1100 wide, or at 780x360 and 844x390 sideways. 1440 and 1920 were clean before the last small change.
- Kitchen, Pooja, Bedroom 3 and Bedroom 4 buttons added.
- Flat 04: first new light bake, day and evening.

## Running
- Blender light bakes for every flat type, day, evening and empty. Scripts and raw bakes are outside the repo in `cheruvu-tools`.
- Known in flat 04 until the next bake lands: evening too bright, one black wardrobe panel, dark smudges where furniture touches.
- Empty rooms still show old furniture shadows until the empty bakes land.

## Still open
- Bathrooms, burnt patches, striped balcony floor seen from some spots, spiky plants, kitchen access, room buttons.
- Exterior: lake edge, cars, people, far city, roads, shop fronts, bare plots.
- Sun, facing, view, compare, share and furniture-fit tools.
- Coverage table for all 56 flats.

## Decisions
- Extra AC units were removed, not re-placed: the building model already has AC ledges.
- The preview link needs a Vercel sign-in. That is a security setting, so it was left as it is.
