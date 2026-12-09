# Placeholders in the sanitized workflows

These four workflow files were cleaned before being shared. Every value that identifies an account, a contact, or an internal resource was replaced with a placeholder. Fill them in on your own n8n instance before activating anything.

| Placeholder | What it is | Where to get it |
| --- | --- | --- |
| `<CREDENTIAL_ID>` | n8n credential ID. Each credential is linked by name (for example "Telegram account"). | After import, open the node and select your own credential. n8n will fill the ID. |
| `<TELEGRAM_CHAT_ID>` | Telegram chat that receives alerts and controls holds. | Send a message to your bot, then read the chat ID from the Telegram API. |
| `<META_APP_ID>` | Meta app ID for Facebook and Instagram triggers. | Meta for Developers, your app settings. |
| `<WHATSAPP_NUMBER>` / `<WHATSAPP_NUMBER_LOCAL>` | The clinic WhatsApp number, in international and local format. | Your business number. |
| `<CLINIC_EMAIL>` | Address that receives escalation emails. | Your email. |
| `<N8N_OWNER_EMAIL>` | The account that owns the n8n credentials. | Your n8n account. |
| `<SUPPORT_BOT_SHEET_ID>` | Google Sheet holding FAQ, Services, Settings, and Escalations/Bookings tabs. | The sheet URL: the ID is the part between /d/ and /edit. |
| `<CLIENT_SHEET_ID>` | Google Sheet with the client records (Clients, Upcoming, Bookings tabs). | Same as above. |
| `<ERROR_LOG_SHEET_ID>` | Google Sheet for the error log. | Same as above. |
| `<ESCALATIONS_TAB_GID>` / `<BOOKINGS_TAB_GID>` | Tab IDs inside the support sheet. | The `gid=` value in the tab URL. |
| `<BOT_PAUSES_TABLE_ID>` | n8n Data Table `bot_pauses` (per-customer pause state). | Create the table in n8n with columns customer_key, paused_until, mode. |
| `<PROCESSED_MESSAGES_TABLE_ID>` | n8n Data Table `processed_messages` (duplicate-message guard). | Create the table with one column: mid. |
| `<ERROR_HANDLER_WORKFLOW_ID>` | ID of the "CS & Auto-Reply Error Handler" workflow. Used as the error workflow. | After importing the error handler, copy its ID into the other workflows' settings. |
| `<N8N_PROJECT_ID>` | Project ID in data table links. Informational only. | Usually ignored after import. |
| `<WEBHOOK_ID>` | Webhook paths are generated again by n8n on import. | Nothing to fill. |

## Import order

1. Import `CS_Auto_Reply_Error_Handler.json` first, then copy its ID into the `errorWorkflow` setting of the other three.
2. Create the two Data Tables with the columns listed above.
3. Import the other three workflows and connect each credential by name.
4. Replace every placeholder in the Google Sheets, Telegram, and WhatsApp nodes.
5. Test with a private test channel before activating. Do not activate against live customers until the test passes.

## Not included

No credentials, tokens, API keys, passwords, or client data are in these files. Business rules, prompts, and escalation logic are kept as they are.
