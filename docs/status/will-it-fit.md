# Will It Fit?

The current upgrade adds a journey home, shared arcade accounts with isolated game saves, validated backups, five introductory packing lessons, earned keepsakes, a 28-bag daily collection and weekly itineraries. See the [journey account notes](will-it-fit-journey.md), [first-play notes](will-it-fit-premium.md) and [daily voyage notes](will-it-fit-daily-voyages.md).

Visual and interaction polish, 29 November 2026.

Thirty new trips span Saltwind Coast, Lantern City and Pineglass Pass. Nine illustrated objects have consistent footprints. Passport stars reward clean arrangements, chapter progression unlocks the next destination, and partial bags resume after a reload. Daily departures use Singapore dates. Original bag links, daily links and completion records remain accessible from the passport.

The polish pass adds destination panoramas to the phone header, passport and completion ticket. Stitched object footprints, clearer grid guides and exact conflict marks make the packing geometry visible. Touch dragging preserves the grip and lifts the object above the thumb, with a bounded nearby snap. A first-use camera guide teaches placement. The zip action becomes available when the bag is complete.

Completed packs can generate a 1080 × 1440 postcard, redrawn from the saved arrangement at full resolution. Native sharing uses a ready image or an immediate text/link payload, with clipboard fallback. Pending image generation is tied to its own result so it cannot overwrite a later trip.

## Verification

- All thirty campaign witnesses and a month of daily puzzles pass the rules tests.
- The arcade build packages the object atlas with the same release number as its importing modules. Byte-for-byte asset equality is checked by the deployment test.
- Edge browser QA completed all thirty campaign solutions and exercised touch dragging, tap placement, rotation, undo, unpack, hint, reset, completion, passport unlocks and daily play.
- Compatibility checks cover original links and records, new shared links, saved partial games, denied storage and reduced motion.
- Small screens use a scrollable layout and support dragging an object across the viewport edge.
- Final review checks include reload during the closing animation, navigation from a shared link, reset after resuming a partial game and preserving older best ratings.
- Targeted browser checks cover all tutorial target quadrants, off-centre grip, nearby snap versus distant rejection, pointer cancellation, exact conflict cells, quick zip, native share activation, image sharing, cancellation and clipboard fallback.

Browser verification uses Edge emulation. Physical phones and screen readers have not been tested. Revenue and player retention have not been measured.

## Delivery

Implemented on branch `codex/will-it-fit-polish` for the existing GitHub Pages arcade.

## Artwork

The built-in image-generation tool produced the transparent object atlas at `games/will-it-fit/public/objects.png`. The nine cells contain a coral sneaker, yellow camera, turquoise book, violet headphones, peach T-shirt, mint bottle, brass keys, ivory mug and pink hairbrush. The renderer fits the illustrations to their fixed footprints and adds the suitcase materials and effects in canvas.

The same built-in tool generated three original destination scenes. Their delivery files retain the original 1536 × 1024 dimensions and use roughly 84% less data after WebP encoding. The saved paths and complete prompt set are in [the destination artwork notes](../art/will-it-fit-destinations.md).

The final edit prompt was

> Clean the alpha cutouts on this game sprite atlas. Preserve exactly the nine illustrated objects, their positions and sizes, colors, material textures and 3 by 3 grid arrangement. Remove ALL red, yellow, magenta, white, green and cyan speckled fringes and noisy halos scattered in the empty space around the objects. The empty space between every object must be perfectly transparent, with crisp, natural anti-aliased edges at the actual object boundaries. Keep all solid object details unchanged. No background color, no checkerboard, no extra shadows or objects, no lettering. Deliver a polished production-ready clean transparent sprite atlas.
