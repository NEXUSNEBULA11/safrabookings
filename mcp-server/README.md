# SAFRA MCP server — Team SAFRA
Search-only MCP (streamable HTTP, stateless, no auth, no payments/accounts).
Tools: search_destinations, search_packages, search_flights, search_hotels,
search_activities, search_extras, plan_trip. Data fetched live from
safrabookings.com/assets/data/*.json; earning links are the existing
Aviasales/Klook/Travelpayouts links already public on the site.

## Deploy free (pick one, under Ahmed's account)
- Vercel: import repo NEXUSNEBULA11/safrabookings, root directory `mcp-server`,
  deploy → endpoint `https://<project>.vercel.app/mcp`; then add domain
  `agents.safrabookings.com` in Vercel + CNAME at Porkbun.
- Cloudflare Workers: `npx wrangler deploy` in this folder → workers.dev URL;
  add custom domain `agents.safrabookings.com` (needs DNS on Cloudflare or CNAME).
Test: `node test/smoke.mjs` (local), then POST initialize/tools/list to /mcp.
Setup page: https://safrabookings.com/en/agents.html
