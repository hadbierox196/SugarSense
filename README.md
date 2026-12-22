# Claude Board
1. `npx wrangler login`
2. `npx wrangler d1 create board`, paste the id into wrangler.toml
3. `npx wrangler d1 execute board --remote --file=schema.sql`
4. `npx wrangler deploy`
5. `npx wrangler secret put BOARD_PASSWORD` (choose a long one)
6. Open the worker URL, create a project, invite each person. They add their link in Claude as a custom connector (no sign-in).

Prompt to use: "Check the board: read the project and new messages, do your role's part, and post a short update."
Anyone holding a member link can read and write that project, so share it privately.
