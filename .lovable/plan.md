# Project Deep Dives, Skills, and Journey

## Scope
- Add the two selected exploration areas: interactive skills and a richer journey archive.
- Make existing project details feel like deeper case studies using only fields already saved for each project.
- Preserve existing portfolio records, inquiry flow, admin CMS, authentication, and the shared scroll-linked 3D scene.

## Approach
- Add Skills and Journey links to the public navigation and make the sections useful on desktop and mobile.
- Present saved technologies by their existing categories as an interactive constellation/list; if no technologies are published, show a restrained empty state rather than invented skills.
- Refine the existing journey timeline into an interactive archive using saved period, title, organization, and description values; preserve its current empty state.
- Expand the existing project-details dialog into a clear case-study reading experience, showing only available overview, problem, solution, contribution, technologies, screenshots, and real links.
- Keep all content sourced from the existing portfolio data and leave admin, storage, and backend behavior unchanged.

## Technical details
- Work within the existing portfolio component and semantic design tokens; do not add packages or another Canvas.
- Keep the current single client-only 3D scene, and update its section anchoring only where new sections affect scroll destinations.
- Record any lasting layout or interaction boundary in `AGENTS.md` before finishing.

## Verification
- Run focused portfolio tests and inspect the preview on desktop and mobile.
- Verify Skills and Journey navigation, category filtering, timeline exploration, project detail content/links, and empty states.
- Check the newest build log and preserve inquiry/admin routes and behavior.