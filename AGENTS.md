<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project decisions
- Keep app pages and navigation on TanStack Start's file-based router because the project is built around its route typing and rendering model.
- Use the generated Lovable Cloud client with row-level policies for portfolio reads and admin writes so public access stays limited to publishable content.
- Keep admin pages behind client-only route checks and enforce every private read or write with database row policies, because route guards alone do not secure data.
- Store profile photo object paths in the existing profile setting and resolve signed read URLs server-side, so the current private media bucket can serve the uploaded portrait without becoming public.
- Keep the public portfolio's R3F scene in one lazy-loaded client-only stage behind the SSR page; it follows section scroll positions, stays pointer-transparent, and does not affect admin rendering.
- Keep public Skills and Journey exploration data-backed by published technology and milestone records; use accessible DOM controls and the existing single Canvas rather than adding a second scene.
