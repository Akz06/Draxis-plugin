# Creator Conventions — Zoho Creator Services Team

> ✏️ **Edit this file with your team's real standards.** These are starting defaults.
> DRAXIS treats everything here as mandatory.

## Environment
- Sandbox app for all DRAXIS builds: `draxis_sandbox`
- Never build into an app whose name contains `_prod` or `_live`.

## Naming
- **Form link names:** `Title_Case_With_Underscores`, singular noun — `Patient_Registration`, `Consultation`
- **Field link names:** `Title_Case_With_Underscores` — `Date_of_Birth`, `Assigned_Doctor`
- **Lookup fields:** name after the target entity — `Patient`, `Doctor` (not `Patient_Lookup`)
- **Reserved words** can't be link names: `return, this, string, type, true, false, input, if, else` (e.g. a "Type" field gets link name `Type_2`, display name "Type")
- **Status fields:** always called `Status`, always a dropdown, first option is the initial state
- **Reports:** `All_<Plural>` for the default list report; `<Role>_<Purpose>` for role views — `Doctor_Today_Queue`
- **Functions:** namespace `draxis`, camelCase names — `draxis.sendDoctorAlert`
- **Pages:** `<Role>_Home`

## Names users see (display names)
- **Display names are plain language.** Field, form, section, report and app names that users
  see must be understandable to non-technical users: words separated by spaces, no
  underscores, no camelCase, no abbreviations or technical terms — `Assigned To`,
  `Date of Birth`, `Due Date` (not `Assigned_To`, `DOB`, `dueDate`).
- **Link names may stay technical** (`Title_Case_With_Underscores`). When a link name has
  underscores, always set `displayname` (forms, fields, sections) / `displayName` (reports)
  so Creator never shows the link name to users.
- **Report columns show display names too.** Creator shows a column header exactly as written
  in the report, so a bare `Due_Date` reaches users as "Due_Date". Write every column whose
  link name has underscores with its display name, underscores replaced by spaces:
  `Due_Date as "Due Date"`, `Assigned_To as "Assigned To"`. Do it in the report's column list
  and in the `fields` lists of its device layouts (both quickview and detailview). Not in
  `filters`, `group by` or `sort by`, which take plain link names. Columns whose link name is
  already plain (`Title`) stay bare.
- In plans and messages to users, refer to fields by their display name.

## Field defaults
- **Multi-line fields** (`type = textarea`): `height = 100px` unless asked otherwise.
- **Rich text fields** (`type = richtext`): `height = 200px` unless asked otherwise.
- Always write the height: without it Creator gives multi-line fields 13px.
- **Radio** (`type = radiobuttons`) and **Checkbox** (`type = checkboxes`) fields always show
  their options in **3 columns**: `layout = 3`. (`layout` is only valid on these two types;
  a single yes/no tick is a decision box, `type = checkbox`, and has no layout.)

## Users, masters and lookups
- **Every app has a Users form** (link `Users`: Name, Email, Phone, Status Active/Inactive)
  with an `All Users` report. **Every field that refers to a person is a lookup to it**
  (`values = Users.ID`, `displayformat = [Name]`) — not Creator's built-in User field. In
  Deluge read the person's email as `input.<Field>.Email`.
- **Non-generic dropdown options become a master form + lookup.** Generic, fixed option sets
  stay a dropdown/radio: status or stage, priority, yes/no, ratings, gender. Options that are
  business data users will add to or change (categories, departments, locations, products,
  vendors, business-specific types) get their own master form (singular name, a `Name`
  field, an `All <Plural>` report), and the field is a lookup to it.

## Menu
- **The menu shows reports only.** Forms go in the menu's `unused` block unless a form was
  specifically requested in the menu; records are added from the report's Add button.
- Each regular form's reports sit in their own section.
- **All master reports** (Users and every other master) sit together in a section called
  **Configuration**.

## Every main form gets
- `Status` (dropdown)
- `Remarks` (multi line)
- An `All_<Plural>` list report
- An auto number ID if users refer to records by number (prefix agreed per client)

## Design rules
- Prefer **lookups** over repeating data across forms.
- Use **subforms** only for line items that never exist on their own (e.g. medicines in a prescription).
- Keep forms under ~40 fields; split into sections or related forms beyond that.
- Required fields: only what's truly needed to save the record.
- Dropdown options: Title Case, no trailing spaces, max ~15 options (otherwise use a lookup to a master form).

## Quality rules (team, 3 Dec 2026)
Every plan and build follows these. The wording DRAXIS uses is in `web/server/src/qualityRules.js`.
1. **One HTML Snippet per page.** A page's whole UI sits in a single HTML Snippet; several snippets side by side don't look right. Checked: `page-one-snippet` warning.
2. **No underscores in names users see**, on forms, fields, sections, reports and pages. Link names may keep them. Checked: `display-name` (forms, fields, sections, reports and now pages).
3. **Backend-only fields stay out of sight.** Flags, totals kept for workflows, codes, IDs and sync markers are hidden on the form and left out of every user report. Only a hidden developer report per form ("<Form> Developer", out of the menu) lists them.
4. **Use Creator components in pages.** Show records with an embedded report or form, chart or gauge; don't build a custom table by looping through records. Checked: `page-loop-table` warning.
5. **Scalability and stability first.** Fetch with criteria (never loop over every record), update in bulk, process large data in batches (a schedule that handles a range per run). Quality over speed.
6. **The app never stops because of a limit.** Plan heavy steps so they stay within Deluge's statement, time and call limits (batches, schedules, criteria); a plan says in its note how.
7. **Quick view and detail view use the canvas layout designer** (sections, tabs, tables, text, icons, lines; related blocks, custom actions, comments, blueprint). Canvas is builder-only: it isn't in the DS code (it exports and imports as JSON). DRAXIS plans it as an automatic item for the browser engine. Canvas isn't available for spreadsheet reports, is web-only, and an app with canvas layouts can't have an application sandbox. Source: [Understand canvas layout designer](https://help.zoho.com/portal/en/kb/creator/developer-guide/reports/canvas-builder/articles/understand-canvas-layout-designer#4_Modules_in_canvas).
8. **Know and use Creator's features.** Prefer a built-in feature to custom code that imitates it. The index of Creator and Deluge features is in `creator-features.md`; keep it current.

## Healthcare clients
- No real patient data in prompts, blueprints or test records.
- Dummy patient names must be clearly fake (e.g. `Test Patient 01`).
- Consent-related fields: decision box + date-time + `users` field for who captured it.

## Deluge style
- Comment the purpose at the top of every script.
- Use `ifnull()` / null checks before using lookup values.
- No hard-coded email addresses — read from a settings form or role.
- Mark anything not from `deluge-patterns.md` with `// DRAXIS-UNVERIFIED`.
