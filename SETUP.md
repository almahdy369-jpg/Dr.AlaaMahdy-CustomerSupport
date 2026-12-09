# Customer Support Live Demo — Website files

This package contains the static website only. It does not modify or replace any n8n workflow.

## Files to copy into the repository root

- Replace the existing `index.html` with this package's `index.html`.
- Add `demo.html`.
- Add `assets/css/style.css`.
- Add `assets/js/site.js`.
- Add `assets/js/config.js`.
- Add `assets/js/demo.js`.

Keep the repository's existing `assets/logo.png`, `brand/`, and `workflows/` folders.

## Before the live demo can send messages

1. Create and activate a dedicated n8n Webhook workflow for the website demo.
2. Make it accept a JSON POST body containing:
   - `message`
   - `channel`
   - `sessionId`
   - `source`
3. Configure the workflow to return JSON. Suggested response shape:

```json
{
  "status": "Completed",
  "category": "general_inquiry",
  "handoff": false,
  "reply": "The actual AI-generated response"
}
```

4. Start the Cloudflare Quick Tunnel to the local n8n port.
5. Put the full public webhook URL in `assets/js/config.js` as `webhookUrl`.
6. Ensure the n8n Webhook response includes the CORS response header:
   `Access-Control-Allow-Origin: https://almahdy369-jpg.github.io`
   (Use the exact published GitHub Pages origin for the repository.)
7. Test the production webhook from the published website.

The demo UI is intentionally disabled until `webhookUrl` is configured. It does not simulate replies.

## Safety

Use a dedicated demo workflow with synthetic test data. Do not expose real customer data, n8n credentials, API keys, or real Meta messaging actions. Add server-side request validation and practical usage limits before making the endpoint public.
