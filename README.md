# Dr. Alaa Mahdy: Customer Support & Auto-Reply Bot (n8n)

**ملخص بالعربي**

مشروع تخرج لفريق من خمسة أشخاص، مبني على عيادة د. آلاء مهدي (Dr. Alaa Mahdy) بإذنها. البوت بيستقبل رسايل العميلات على واتساب وماسنجر وإنستجرام، يحدد نوع الرسالة (سؤال عن خدمة، سعر، حجز، تأجيل، إلغاء، شكوى، حالة صحية، أزمة)، ويرد من قاعدة معرفة معتمدة في Google Sheets بمساعدة Gemini، وبصوت د. آلاء. أي طلب شخصي أو حساس أو مالي بيتحوّل لد. آلاء على تيليجرام أو إيميل، والبوت مبيأكدش حجز ولا دفع ولا استرجاع. فيه كمان وركفلو لمعالجة الأخطاء، ووركفلو بيخلي د. آلاء توقف البوت على عميلة معينة وترجّعه من تيليجرام.

صفحة `index.html` عرض ثابت للفريق: شرح المسارات، تجربة محادثة، وتجربة لقواعد كلمات الخطر والتكرار. كل ده بيشتغل جوه المتصفح ومفيش أي حاجة بتتبعت لأي سيرفر.

ملفات الوركفلوات دي منزوعة منها الـ IDs والأسرار، ومحتاجة كريدنشيالز بتاعتك عشان تشتغل (الخطوات تحت).

---

## What this project is

A customer-support assistant for Dr. Alaa Mahdy's transformation-coaching practice, built as an n8n project for a graduation course. It answers incoming client messages on WhatsApp, Facebook Messenger and Instagram from an approved knowledge base, and hands anything personal, medical, financial or sensitive to Dr. Alaa for a human reply.

It is a student project, not an official clinic service.

The chat model is Google Gemini (the exported nodes use `models/gemini-3.5-flash-lite`). The knowledge base is a Google Sheet the team edits without touching the workflows. Replies are written in the client's own language: Egyptian Arabic, Franco-Arabic or English.

## The four workflows

| File | Nodes | Trigger | What it does |
| --- | --- | --- | --- |
| `workflows/alaa-mahdy-whatsapp-bot.json` | 30 | WhatsApp Trigger (WhatsApp Business Cloud) | Normalises the incoming message, filters the practice's own messages, checks crisis keywords, drops duplicate message IDs, checks whether the bot is paused for this client, reads the knowledge base and the client sheet, asks the Gemini agent for a structured decision, formats and sends the reply, then logs the request and alerts Dr. Alaa when the case needs her. |
| `workflows/alaa-mahdy-facebook-instagram-bot.json` | 37 | Facebook Trigger (page, `messages`) and Facebook Trigger (Instagram, `messages`) | The same path for Messenger and Instagram DMs, plus reading a shared post when a client sends one, and telling Dr. Alaa's own manual reply apart from a client message (echo handling). When Dr. Alaa replies by hand, the bot saves that reply to memory and stays quiet for that client. |
| `workflows/alaa-mahdy-error-handler.json` | 10 | Error Trigger, plus a daily schedule | Collects the failure details, classifies severity, sends a Telegram alert and appends a row to an Error Log sheet. Critical errors take their own branch. A daily schedule at 18:00 (Africa/Cairo) summarises the last 24 hours by email. |
| `workflows/alaa-mahdy-hold-resume.json` | 8 | Telegram Trigger (`callback_query`) | Gives Dr. Alaa two buttons, hold the bot for one client and resume it. State is kept in an n8n Data Table, and the bot confirms each press back to her in Telegram. |

The WhatsApp and Facebook workflows are two separate builds rather than one shared flow, because the triggers and the reply nodes differ per channel.

## Repository layout

```
.
├── index.html                     static project page (Arabic, opens in any browser)
├── README.md
└── workflows/
    ├── alaa-mahdy-whatsapp-bot.json
    ├── alaa-mahdy-facebook-instagram-bot.json
    ├── alaa-mahdy-error-handler.json
    └── alaa-mahdy-hold-resume.json
```

`index.html` needs no server and no build step. It carries its own copy of the four workflows so its node map and download buttons work offline.

## How to import into n8n

1. In n8n, choose **Import from File** and pick one of the JSON files. Repeat for all four.
2. Create your own credentials (list below) and attach them to the nodes that ask for them.
3. Replace every `PASTE_...` value with your own ID. The placeholders are listed in the next section.
4. Create the two n8n Data Tables, `processed_messages` and `bot_pauses`, with the columns the Data Table nodes expect, and paste their IDs into `PASTE_YOUR_TABLE_ID`.
5. Set the error workflow: open each of the other three workflows, go to Settings, and choose your copy of the error handler as the Error Workflow. It replaces `PASTE_YOUR_ERROR_WORKFLOW_ID`.
6. Save, then activate. Point the Meta app webhook at the production URL of the Facebook and Instagram triggers, and connect the WhatsApp Business account to the WhatsApp trigger.
7. Run one test message per channel before letting it near a real client.

## Credentials you need

| Credential | Used for |
| --- | --- |
| WhatsApp OAuth account (`whatsAppTriggerApi`) | WhatsApp Trigger |
| WhatsApp account (`whatsAppApi`) | reading the image URL, downloading the image, sending the reply |
| Google Gemini (PaLM) API (`googlePalmApi`) | the chat model in both channel workflows |
| Facebook Graph App (`facebookGraphAppApi`) | the Messenger and Instagram triggers |
| Facebook Graph (`facebookGraphApi`) | sending replies on Messenger and Instagram |
| Google Sheets OAuth2 (`googleSheetsOAuth2Api`) | knowledge base, client sheet, escalation and booking logs, error log |
| Gmail OAuth2 (`gmailOAuth2`) | alerts to Dr. Alaa and the daily error digest |
| Telegram (`telegramApi`) | alerts and the hold/resume buttons |

n8n Data Tables are built in and need no credential.

## Placeholders to replace

| Placeholder | Meaning |
| --- | --- |
| `PASTE_YOUR_CREDENTIAL_ID` | credential ID on every node that needs one |
| `PASTE_YOUR_WORKFLOW_ID` | the workflow's own ID after import |
| `PASTE_YOUR_ERROR_WORKFLOW_ID` | the error handler workflow ID |
| `PASTE_YOUR_KB_SHEET_ID`, `PASTE_SHEET_TAB_ID` | knowledge-base spreadsheet and tab IDs |
| `PASTE_YOUR_CLIENT_SHEET_ID` | the client sheet |
| `PASTE_YOUR_ERROR_LOG_SHEET_ID` | the Error Log sheet |
| `PASTE_YOUR_TABLE_ID` | n8n Data Table IDs (`processed_messages`, `bot_pauses`) |
| `PASTE_YOUR_TELEGRAM_CHAT_ID` | Dr. Alaa's Telegram chat ID |
| `PASTE_YOUR_EMAIL` | the address that receives alerts and the daily digest |
| `PASTE_YOUR_META_APP_ID` | the Meta app ID on the Facebook triggers |
| `PASTE_YOUR_WHATSAPP_NUMBER` | the practice's WhatsApp number in the "talk to Dr. Alaa" link |

## Data sources

* **Knowledge base sheet** with `FAQ`, `Services` and `Settings` tabs. The bot reads it on every message through a Sheets `batchGet` call. `Settings` holds the on/off switch for the bot.
* **Client sheet**, read to tell a new client from a subscriber. The bot only ever speaks about the client it is talking to.
* **Escalations** and **Bookings** tabs, appended to when a case goes to Dr. Alaa or a booking lead comes in.
* **Error Log** sheet, written by the error handler.
* **n8n Data Tables**: `processed_messages` for duplicate detection and `bot_pauses` for the hold state.

## What the bot decides

The agent returns a structured object rather than free text: `reply`, `language`, `client_type`, `category`, `policy_decision`, `request_details`, `needs_human`, `priority`, `human_reason`, `booking_interest`, `service`. The categories are a fixed list (greeting, about, services, pricing, payment, booking, form_submitted, payment_proof, form_issue, followup_booking, reschedule, freeze, cancel_refund, absence, urgent_support, health_personal, crisis, discount_request, existing_client, complaint, policy, nutrition, unclear, other). The workflow branches on `needs_human` and `priority`.

A keyword check runs before the model. Strong crisis words go straight to a containment reply with official helplines and an immediate Telegram alert. Possible crisis words are still answered by the model, which is told to treat any doubt as a crisis.

## Honest limitations

* **It never confirms a booking, a payment, a refund or a new appointment time.** Those go to Dr. Alaa. This is a design rule in the prompt, not a missing feature.
* **It does not read lab results, prescriptions or reports, and does not diagnose.** It acknowledges and forwards.
* **It does not watch video or listen to voice notes.** It asks the client to write the message instead.
* **It does not send Zoom links, session notes, a client's private follow-up link, or the free-session link.**
* **No accuracy figure is claimed.** The team has not published a measured result on a labelled test set, so none is stated here.
* **The knowledge base is only as good as the sheet.** Prices, services and policies come from the sheet and from the prompt, and a wrong entry becomes a wrong answer.
* **Meta app setup is per app.** An app in Development mode only reaches testers and role holders; real clients need the app Live and through App Review. WhatsApp allows one webhook URL per app.
* **WhatsApp free-form replies only work inside the 24-hour customer service window.** Outside it, WhatsApp requires a template message, which this project does not build.
* **Instagram and Messenger echo handling depends on the app ID check.** If the app ID placeholder is not replaced, Dr. Alaa's own manual replies can be mistaken for client messages.
* **The error workflow is not attached automatically on import.** You have to select it in each workflow's settings, or failures will go unnoticed.
* **Deduplication and pause state live in n8n Data Tables.** Clear them and the bot can answer the same message twice.
* **The page is a static demo.** The chat and rule demos run on canned data in the browser. They are not connected to the workflows and send nothing anywhere.
* **The workflows were built and reviewed in a development setup, not run against real clients.** Test on a copy with test accounts first.

## Before publishing this repository publicly

The agent system prompt inside the WhatsApp workflow (`WA · WhatsApp Agent`) contains the practice's service policies, including refund amounts. It is in the file on purpose, so the bot's behaviour can be read and reviewed. If this repository is going to be public, decide with Dr. Alaa whether those figures should stay in, or be replaced with placeholders.

No real client data is included: no client names, phone numbers, chat IDs, form links, sheet IDs, credential IDs or payment handles. The only phone numbers in the files are public official helplines used in the crisis reply: ambulance 123, the Ministry of Health mental-health line 16328 / 105, and the National Council for Women complaints office 15115 and its WhatsApp 01007525600.

## What was removed from the exports

* Credential IDs, replaced with `PASTE_YOUR_CREDENTIAL_ID`.
* Workflow IDs, replaced with `PASTE_YOUR_WORKFLOW_ID` and `PASTE_YOUR_ERROR_WORKFLOW_ID`.
* Data Table IDs, replaced with `PASTE_YOUR_TABLE_ID`.
* Spreadsheet IDs and tab IDs, replaced with `PASTE_YOUR_*_SHEET_ID` and `PASTE_SHEET_TAB_ID`.
* Telegram chat ID, replaced with `PASTE_YOUR_TELEGRAM_CHAT_ID`.
* The alert email address, replaced with `PASTE_YOUR_EMAIL`.
* The Meta app ID and the practice's WhatsApp number, replaced with placeholders.
* `instanceId`, `versionId`, `cachedResultUrl` and pinned test data.

Node-level random IDs are left as they are. They are internal to n8n and identify nothing outside the instance.

## Team and credit

A five-person graduation project, built for Dr. Alaa Mahdy's practice with her agreement. The team designed the workflows, the knowledge base, the rules and the page.

If you reuse this, keep the credit and check with Dr. Alaa before running anything on her real channels.
