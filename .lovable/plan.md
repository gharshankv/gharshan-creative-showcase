# Phase 2: Shared Scrollable Universe

## Scope
- Add one connected, scroll-reactive 3D environment to the existing public portfolio.
- Preserve existing portfolio content, numbered service/project layouts, inquiry submission, admin routes, and backend behavior.
- Keep the private admin unchanged. Current public sections become the scene's world landmarks; this phase does not restore removed sections or add the other cinematic features from the larger brief.

## Approach
- Add React Three Fiber for the existing React 19 app and create one reusable Canvas scene, not multiple per-section canvases.
- Mount WebGL only on the client while keeping the portfolio route and its data flow intact.
- Place one viewport-sized scene stage within the existing page flow. Drive the camera along a continuous world path from actual section scroll positions, so 3D landmarks travel with the visitor rather than sitting as a static backdrop.
- Use a small number of procedural, abstract structures and points; no remote assets, new backend tables, or new admin system.
- Keep DOM content in the foreground with pointer access. Use bounded pixel ratio, low object counts, and scroll-only motion that respects reduced-motion settings.
- Apply the cosmic palette only to the public portfolio; leave the admin's light design tokens intact.

## Technical details
- Add `three` and `@react-three/fiber` compatible with React 19; do not add Drei or post-processing unless the implementation proves it necessary.
- Isolate the browser-only scene in a dynamically imported component rendered behind TanStack's `ClientOnly` boundary, preserving SSR for the page content.
- Keep per-frame camera values in refs and update them from scroll/resize events; use a single Canvas and set a ready marker after its first frame.
- Record the scene boundary and rendering constraints in `AGENTS.md` for future iterations.

## Verification
- Run the existing focused tests and check the preview's latest build log.
- Capture desktop and mobile screenshots after waiting for the scene-ready marker; confirm the scene visibly changes between page landmarks and text remains readable.
- Check that existing inquiry and admin routes still load; end-to-end admin actions remain limited by the unavailable admin session.