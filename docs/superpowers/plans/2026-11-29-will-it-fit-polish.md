# Will It Fit? visual and interaction polish

Improve the existing thirty-trip game through clearer object geometry, more responsive handling, destination artwork and a more useful completion experience.

## Observed issues

- Transparent artwork hides the actual collision shape of irregular objects.
- Fabric detail competes with the grid and makes placement harder to read.
- Mobile players miss the destination because the destination card is hidden.
- The opening gives equal emphasis to every object and to an unfinished zip action.
- The result screen and passport provide little visual context for the trip or next departure.

## Implementation

1. Keep the existing object illustrations and puzzle rules. Add subtle stitched footprint backings, quieter fabric and clearer grid guides. Invalid placement marks the actual conflicting cells.
2. Improve pickup feedback and dragging, including a finger lift on touch screens and near-position snapping that stays within a small explicit distance. Show a short, dismissible first-use camera example without charging a hint. Completed packing enables the primary zip action.
3. Generate three original destination panoramas in a consistent miniature storybook style. Use them in the mobile header, desktop destination, passport chapters and completion postcard. Package all assets with their importing release.
4. Improve the result ticket with the earned location and next named departure. Offer a shareable postcard with text/link fallback. Preserve old links, saved records, ratings and in-progress sessions.
5. Run all rules tests, independent browser QA, visual screenshot review, compatibility and save/reload checks. Publish through the existing arcade workflow and verify actual live play.

## Ownership

- Main agent owns draw.mjs, index.html, style.css, postcard export and generated assets.
- Interaction implementer owns app.mjs and any task-specific interaction tests.
- Independent QA and review verify the completed feature.

No new external services, analytics, accounts or payments are part of this pass.
