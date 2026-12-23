# Creator and Deluge features: index

What Zoho Creator and Deluge offer, so plans use a built-in feature before custom
code (quality rule 8 in `creator-conventions.md`). The short version the planners
read on every request is `web/server/src/creatorFeatures.js`; keep both in step.

**Where the details come from**

| Need | Source |
|---|---|
| Exact DS syntax the builder writes | The Creator toolkit docs, `<DOCS>` (see `zcreator-toolkit.md` §0) (forms, reports, pages, workflows, permissions, customer portal, custom API, connections, and 632 Deluge pages including `deluge/built-in-functions`, `deluge/Integrations`, `deluge/ai-and-zia`) |
| What a feature does and where it lives in Creator | Creator help centre, <https://help.zoho.com/portal/en/kb/creator> |
| Deluge language reference | <https://www.zoho.com/deluge/help/> |

Last read: 3 Dec 2026. Sections marked *not read yet* need a pass.

## Creator help centre

Top level of <https://help.zoho.com/portal/en/kb/creator>:

- **Developer Guide**: <https://help.zoho.com/portal/en/kb/creator/developer-guide>
  - Getting started; Creating applications; Post-creation applications setup
  - Forms; Reports (incl. the canvas builder, below); Pages; Workflows
  - Agents (<https://help.zoho.com/portal/en/kb/creator/developer-guide/agents>): see below
  - Application settings; Microservices (below); Environments; Testing; Portal; Hosting
  - Users; Organization; Governance; Metrics; Operations; Billing
  - ZML Guide (<https://help.zoho.com/portal/en/kb/creator/developer-guide/zml-guide>)
  - Account Setup; Others
  - Mobile; Mobile code sign; Mobile SDK; Marketplace
  - Limitations: see below (the numbers behind quality rule 6)
  - UI Designer (<https://help.zoho.com/portal/en/kb/creator/developer-guide/ui-designer>): see below
- **Developer Platform**: <https://help.zoho.com/portal/en/kb/creator/developer-platform>: Extensions, Developer Console
- **Build Anywhere** (beta): <https://help.zoho.com/portal/en/kb/creator/build-anywhere>: Creator for Claude Code, Creator AI Studio in VS Code, building apps from other AI platforms
- Security (<https://help.zoho.com/portal/en/kb/creator/security>): see below
- Migration Guide; FAQs; Pre-built Apps; Pre-built Extensions; Mobile; Zoho Creator Academy; Procurement: *not read yet*

### Canvas layout designer (report detail view)

Source: [Understand canvas layout designer](https://help.zoho.com/portal/en/kb/creator/developer-guide/reports/canvas-builder/articles/understand-canvas-layout-designer#4_Modules_in_canvas), [Manage custom layout](https://help.zoho.com/portal/en/kb/creator/developer-guide/reports/canvas-builder/articles/manage-custom-layout), [Create custom template layout](https://help.zoho.com/portal/en/kb/creator/developer-guide/reports/canvas-builder/articles/create-custom-template-layout).

- Designs a report's record **detail view** by drag and drop, from scratch, a template, or an imported JSON. The pages don't mention quick view.
- Modules:
  - **Data**: form and system fields, custom actions, comments, blueprint, related blocks (from: subforms and lookups; to: forms that look this one up)
  - **Elements**: section, tab, table, text, icon, line (each fixed or fluid)
  - **Style**: font, colours, border, shadow, radius, padding, margin, background image
- Limits: admins and developers only; web only (not phone or tablet); not for spreadsheet reports; not auto-saved; an app with canvas layouts can't have an application sandbox.
- **Not in DS.** A layout is exported and imported as JSON from the builder, and its schema isn't documented. DRAXIS plans canvas work for the browser engine.

### Limitations (read 3 Dec 2026)

Source: <https://help.zoho.com/portal/en/kb/creator/developer-guide/limitations> (workflows, reports, forms and fields, pages, application settings, operations, environments, general).

- **Deluge:** about 5,000 to 50,000 statements per function, by plan (dev and stage get the full count). Action calls (on load, on user input, subform rows, lookup filters, formulas): 120 per minute per IP, 250 per minute per app or portal.
- **Batch workflows:** one runs at a time per account; fetch-with-range and delete cap at 5,000 records; no `old`, `getUrl`, `postUrl`, global variables; up to 5 variables.
- **Cloud functions:** 40 s each, at most 5 per Deluge transaction.
- **Blueprints:** 50 statements per stage or transition function; 100 stages and transitions; 5 common and 5 parallel transitions.
- **Mail and files:** attachments 15 MB; file objects in Deluge under 2 MB; upload field 50 MB; image 10 MB; info message cut above 50 KB. A From address other than the admin or login user restricts To to the admin (use verified addresses).
- **Forms:** fields per form depend on field length (60 single-line fields at 255 characters, 4,000 at 4); multi-line about 64 KB; lookup up to 4 display fields; 5,000 choices.
- **Reports:** 150+ fields block report and app duplicate and DS export; 20 subform fields shown; bulk select 1,000; import workflows run for the first 3,000 records; 2 custom sort or group fields; quick view won't load if a subform or multi-lookup maps 2,500+ records; PDF export 50,000 records.
- **Pages:** HTML snippet about 450,000 characters; 50 page variables; one script per page, which can't write data or call functions; charts plot the first 200 points.
- **Environments:** up to 800 components per publish, 30 minutes; dev and stage share 20% of plan limits.
- **Operations:** audit trail keeps 6 months and skips script updates; backups fail above 1 GB data or 3 GB files.
- **Portals:** import at most 1,000 portal users at a time. **Mobile:** no multi-column form layouts, no spreadsheet reports, no kanban drag between columns.
- **Microservices:** prediction models up to 20 fields and 20 criteria; OCR images and PDFs 5 MB; connection authorisation valid 90 s; custom-connector connections work only in `invokeurl`; datasource dropdowns 500 options; custom API up to 50 status codes.
- Not in these pages: per-task counts (fetch, insert, invokeurl, sendmail) and records per fetch.

### Plan limits

Source: <https://www.zoho.com/creator/pricing-comparison.html> (read from text; columns may be slightly off). Free / Standard / Professional / Enterprise:

| Limit | Free | Standard | Professional | Enterprise |
|---|---|---|---|---|
| Deluge statements per run | 5,000 | 10,000 | 20,000 | 50,000 |
| Records | 5,000 | 25,000 per user | 100,000 per user | 250,000 per user |
| Apps | 1 | 1 | unlimited | unlimited |
| Developer API calls a day | 250 | 250 per user | 500 per user | 1,000 per user |
| External calls (webhooks, integration tasks) a day | none | 100 per user | 250 per user | 500 per user |
| Emails a day | 50 per user | 100 per user | 250 per user | 500 per user |
| Custom schedules a month | none | 90 per user | 300 per user | 600 per user |
| AI calls a month | none | 200 | 1,000 | 1,000 |
| Connections | none | 10 | 50 | 100 |
| Roles per app | none | 50 | 200 | 1,000 |
| Permission sets per app | none | 10 | 50 | 250 |

Plan for the lowest plan the customer might use; 10,000 statements is a safe default.

### Agents

Source: <https://help.zoho.com/portal/en/kb/creator/developer-guide/agents>. All builder-only, not DS.

- **Build agent:** Zia changes an app from a prompt and the developer applies it; can't delete components or touch records; paid Creator 6 plans.
- **Chat agent:** end users ask about and update data in live mode; set up in the builder (connected forms, read or read and write, guardrails). Early access, enterprise plan. 30 per organisation, 25 forms each, 25 records per request; only On Validate and On Success run on its writes.
- **Zoho MCP for Creator:** an MCP server for outside AI clients, set up in the Zoho MCP app; needs Environments on; uses Developer API calls.

### Microservices

Source: <https://help.zoho.com/portal/en/kb/creator/developer-guide/microservices>.

- **Custom API:** a Deluge function exposed as an API (DS can carry it; see the toolkit's custom-API docs).
- **Connections:** OAuth to Zoho and 1,000+ services, set up in the builder, paid plans only; Deluge uses them with `invokeurl … connection`.
- **Datasources:** a third-party module used as data through a connection (builder).
- **AI Modeler** (<https://help.zoho.com/portal/en/kb/creator/developer-guide/microservices/ai-modeler>): ready-made models (keyword extraction, sentiment, OCR, object detection) and custom ones (prediction, OCR, object detection), built and trained in the builder and added to forms as AI fields. Each run uses one AI call. Paid plans; building needs Creator 6.
- **AI Agent** (skill): a prompt plus Deluge functions, set up in the builder by admins. Deluge calls it with `invokeurl` POST to `https://www.zohoapis.com/creator/aiskill/<owner>/<agent>` with `{"data":{"query":"…"}}` and a Creator connection. Needs Zia with an OpenAI key (not Zoho GenAI); uses no AI or API calls.
- Augmented Reality: up to 50 sets of 50 models, 30 MB each; *not read in detail*.

### UI Designer

Source: <https://help.zoho.com/portal/en/kb/creator/developer-guide/ui-designer>. Builder-only design of **portal pages**: elements (tab, embed URL, menu, text, button with a Deluge action, image, icon, stacks, portal sign-in forms, canvas) and per-element style.

### Security

Source: <https://help.zoho.com/portal/en/kb/creator/security>.

- Builder's job: least-privilege permissions, users added on a need-to-know basis, MFA, review audit history.
- Fields can be set to **encrypt data** (at rest, AES-256); uploaded media is encrypted automatically.
- Access tools: users and permissions, roles, data sharing, domain restriction, IP restriction, customer portal.
- **Roles** (<https://help.zoho.com/portal/en/kb/creator/developer-guide/users/articles/understand-roles-in-creator>): a hierarchy where a role sees its own and its juniors' records ("share data with peers" widens it). A record's owner is the adding user, or a Users field on the form. Admins and developers take no role and see everything. Integration forms ignore roles. Paid plans; builder-only.
- **Permissions** (<https://help.zoho.com/portal/en/kb/creator/developer-guide/application-settings/manage-and-configure-user-permissions/articles/understand-user-permissions>): permission sets (view, edit, view all, modify all per component) plus data-sharing rules (read or read/write), which override the hierarchy. The toolkit's permission docs cover what DS can carry.
- **Field encryption** (<https://help.zoho.com/portal/en/kb/creator/developer-guide/apps/forms/articles/understand-data-encryption>): text, email, phone, date, number, currency and similar fields. An encrypted field can't be a lookup or no-duplicates, and filters allow only is, is not, empty and not empty. Reports can mask it. Turning it on locks the app about 30 s per 100,000 records. Fields can also be marked as health data (ePHI).
- **Audit trail:** basic logs user actions; advanced adds Deluge, API and workflow changes. Paid plans keep changes 3 years. Deleted records can be restored within 3 days.
- **Domain restriction:** only users with a verified email domain; others become inactive.
- Not read yet: GDPR, HIPAA, HDS, Accessibility.

## Deluge help

Top level of <https://www.zoho.com/deluge/help/>:

- Overview; where Deluge runs (40+ Zoho products)
- **Integration tasks**: <https://www.zoho.com/deluge/help/integration-tasks.html>. About 260 built-in tasks across ~35 Zoho services, written as `zoho.<service>.<action>(…)`. Services listed: SDP Cloud, Analytics, Bookings, Books, Calendar, Cliq, Connect, Creator (Creator V2: get, get by ID, create, update records), CRM and CRM V8, Desk, Inventory, Invoice, Mail, Map, Notebook, People, Projects, Recruit, SalesIQ, Sheet, Sign, Billing, WorkDrive, Writer, Zoho One and Zoho Directory (user and group management)
- Each integration call counts against the plan's external-calls limit.
- Integration calls inside a loop count once per pass. Creator V2 tasks (get, get by ID, create, update) count against the Developer API or external-calls limit.
- **Data types** (<https://www.zoho.com/deluge/help/datatypes.html>): text, number, decimal, boolean, date-time, time, list, key-value (map), collection, file; `null` is a constant.
- **Built-in function groups** (<https://www.zoho.com/deluge/help/built-in-functions.html>): collection, text, number, date-time, time, encryption, logical, boolean checks, type check, type conversion, utilities, XML, list, map.
- Statements, invokeurl and Deluge limits pages weren't found on the site; the toolkit's `kit/docs/deluge/` has them.
