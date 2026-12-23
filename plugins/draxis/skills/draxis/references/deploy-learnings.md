# Deploy learnings: what Creator rejects that the compiler accepts

`zcreator diagnostics` compiling clean does **not** mean Creator will import the app.
Creator's import engine checks more, and usually answers with a vague
`code 3200` and no file or line number. Every rule below is either a hard rule in the toolkit docs or something seen in a real
deploy. A generic 3200 can also come from the account itself, not the app (see
"Resolved" below).

**Check these before every deploy.** The DRAXIS web console runs them automatically
(`web/server/src/validate.js`) after generating fragments and before compiling. When you
build by hand through the engine skill, check them yourself in Phase 5.

**Grow this file.** When an upload or update fails for a new reason, add a row with the
exact error text, the cause and the fix, then add the check to `validate.js` (rule id in
the last column) with a test in `web/server/test/fixes.test.js`.

## Rules

| # | Rule | Error you get when it's broken | Fix | `validate.js` rule |
|---|---|---|---|---|
| 0 | A field's `row` is its **parent section's** row, not its position. In a one-section form every field has `row = 1` (the section's row), and the order of the field blocks sets the order on screen. Rows 2, 3, … point at sections that don't exist. | Not confirmed: the compiler passes it, and the docs make it mandatory. Fixing it alone did not stop the generic 3200 |  Give every field the row of the section it sits under; later sections use `row = 2`, `3`… with `visibility = true`, and their fields use the same row | `field-row`, `first-section` |
| 1 | `font` in `devices/web/theme.ds` must be one of: `barlow`, `comfortaa`, `lato`, `montserrat`, `nunito`, `opensans`, `poppins`, `quicksand`, `raleway`, `rubik`, `inter` (lowercase, quoted). `Roboto` is **not** allowed. | `code 3200` "A problem encountered while creating the application", no line number | Use a font from the list | `theme-font` |
| 2 | `variant` in `layout { }` must be `variant_1` (default), `variant_2` or `variant_3`. With `theme_1` + `variant_1`, leave out the `layout` block | Import rejection | Use a listed variant, or leave it out | `theme-variant` |
| 3 | `color options { color = "<n>" }` is mandatory in every `customize` block | Import rejection | Add `color options` | `theme-color` |
| 4 | An app name must be new **in that account** (each account and DC has its own names; DRAXIS keeps deploy records per account in `_deploy/<account>@<dc>/`). `upload` always **creates** an app. Creator checks the name **before** the content, so this error says nothing about whether the content would be accepted. | `code 3200` "Error at line number: 1 — Application with same name already exist" | Upload under the next free name: `<Name>_1`, `<Name>_2`, … The web console does this by itself (up to 5 tries) and keeps the new name for that run, so later deploys `update` it | handled in `steps.js` deploy |
| 5 | After a successful upload, every later push is `update --only <changed paths>`, never a second `upload` | A silent duplicate app (`<Name>1`) that still reports success | Use the deploy manifest in `<app>/.zcreator/version/`, and never delete that folder | handled in `steps.js` deploy |
| 6 | `update` cannot delete components or fields | `Cannot update: deletions cannot be pushed to Creator` | Put the component back in the plan, or delete it in Creator by hand | `zcreator changes` → `deleted` |
| 7 | Field link names: unique within the form (case-insensitive), start with a letter, never a built-in name (`ID`, `Added_Time`, `Modified_Time`, `Added_User`, `Modified_User`, `Added_User_IP_Address`, `Modified_User_IP_Address`) | Compile or import error naming the field | Suffix duplicates (`Name_2`), prefix leading digits (`F_2nd_Contact`) | `field-duplicate`, `field-name`, `field-reserved` |
| 8 | Form and report link names are unique across the app and start with a letter | Compile or import error | De-duplicate with a suffix | `duplicate-component`, `form-name` |
| 9 | Every form and report is in the web menu exactly once, and `SharedAnalytics_Section` appears exactly once | Validation error on import | Map each component once; keep the shared section verbatim | `menu-mapping`, `menu-unknown`, `menu-shared` |
| 10 | Every report has `devices/web.ds`, and its `quickview`/`detailview` fields are all columns of the report | Import error on the report | Generate the layout from the report's own columns | `report-device`, `device-field` |
| 11 | Report columns are fields on the report's form | Compile error | Map plan labels to field link names | `report-column` |
| 12 | Every form has at least one submit button | Import error | Keep the standard `on add` / `on edit` actions | `form-submit` |
| 14 | **A failed upload can still reserve the app name.** After the generic 3200, the name comes back as "already exist" on the next upload, even though `list_apps` shows nothing | `code 3200` "Application with same name already exist" for a name that was never created successfully | Don't retry the same upload blind. Each failed attempt can use up another name. Treat this as a reason to stop and investigate | `steps.js` remembers refused names per run (`takenNames`) |
| 15 | **An app downloaded from Creator may not compile locally.** Creator's own export of `devices/phone/theme.ds` and `devices/tablet/theme.ds` can use named colour presets (`chryslerpurple`, `amethyst`) the compiler rejects | `Named preset color '…' is not supported here` on a fresh `zcreator download` | When changing an existing app, compile it once right after download and judge a change only by the errors it **adds** (match by file + message, not line). Don't "fix" Creator's files unasked | `edit/engineDs.js` baseline |
| 16 | **zcreator 0.1.0 `update` can fail locally before sending.** It saves a copy of the update package under `<workspace>/miscellaneous/` without creating the nested folders its entries use | exit **2**: `ENOENT: no such file or directory, open '…/miscellaneous/<app>/ds/APP.ds'` (nothing reached Creator) | Create the missing folder and run `update` again; DRAXIS does this automatically (`zcUpdate` in `web/server/src/zcreator.js`). Exit 2 is never a Creator rejection; only exit 1 is | `zcUpdate` retry |
| 17 | **A task in a workflow's `actions { }` block takes fixed text only.** `sendmail ( subject : "New Task: " + input.Title … )` compiles, but Creator reads the `+` as a field name | `code 5030` "PopulateException: Error at line number: 19 — Field '+' does not exist in form 'Task'" (line number is inside the update's `WORKFLOW.ds`, saved under `miscellaneous/<app>/ds/`) | When any value is built from fields, use ONE `custom deluge script ( … )` block in that `actions` block and write Deluge there (the docs prefer this form anyway). Tasks (`sendmail ( … )`, `success message "…";`) only with fixed text | `task-literal` |
| 18 | **Inside Deluge code, `sendmail` uses square brackets:** `sendmail [ from : … to : … subject : … message : … ];` — not the task form `sendmail ( … )` | Import/runtime failure of the workflow (Creator reports only the first error, so this can hide behind rule 17) | Use `sendmail [ … ];` inside `custom deluge script ( … )` and a schedule's `on load ( … )` | `deluge-sendmail` |
| 19 | **A Users field's value is the user name, not the email.** `to : input.Assigned_To` sends to a name | Emails fail or go nowhere (no compile or import error) | Email a Users field with `input.Assigned_To.email` / `record.Assigned_To.email` (docs: `deluge/core-language/creator-form-fields-and-attributes.md`, Users sub-fields `User_name`, `email`) | `users-email` |
| 20 | **Where schedules live.** A schedule tied to a form's date field (`form = …`, `start = <DateField> …`) is a form schedule under `components/<Form>/workflows/form-schedules/`. A schedule with a fixed start (`start = "yyyy-MM-dd HH:mm:ss"`, no `form`) is app-level: Creator stores it in `common/custom-schedules/<Name>.ds` | No error: Creator accepts it in the form folder but files it under `common/custom-schedules/`, so local copies and the live app disagree about the path | Write fixed-start schedules to `common/custom-schedules/<Name>.ds` | DS engine prompt |
| 21 | **Creator stores a User field as a picklist.** `type = users` is accepted, but Creator saves and exports it as `type = picklist` with `module = users` and `displayformat = [username]` | None (expected): a download shows `picklist` where you wrote `users` | Don't "fix" it back. Read the email with `<Field>.email` in Deluge (rule 19) | — |
| 22 | **An existing field can't become a lookup, and an existing lookup can't be re-pointed, in an update.** Seen both ways: a Zoho User field (`type = picklist`, `module = users`, itself a lookup to Zoho users) changed to `values = Users.ID`, **and** a plain static dropdown (`values = {"Work","Personal","Errands"}`) changed to `values = Category.ID`. Both refused | `code 5030` "ApplicationException: Reference form / field cannot be updated for lookup fields." Nothing is applied | Leave the field alone in the update. Either (a) delete the old field in Creator by hand, then add the new lookup with the same link name in a later update, or (b) add a new lookup field with a new link name and retire the old one later. Ask the user which; (a) loses the old field's data | DS engine prompt, change planner |
| 23 | **Where field-triggered workflows live.** A form workflow whose event block is `on user input of <Field>` or `on update of <Field>` is stored by Creator under `components/<Form>/workflows/field-workflows/`, not `form-workflows/` | No error: Creator accepts it from `form-workflows/` and files it under `field-workflows/` (seen 25 Nov 2026), so local copies and the live app disagree about the path | Write field-triggered workflows to `field-workflows/`; the DS engine moves a new one there (`relocateWorkflows` in `edit/engineDs.js`) | DS engine |
| 24 | **Create an app with pages through `POST /api/v2/<account>/application` (the packed `.ds` as plain text), never the `.zds` import.** zcreator 0.1.0 (vendored, built 16 Nov 2026) `upload` always builds a `.zds` (main `.ds` with every page blanked to `Content=""`, pages in a separate `pages/` folder) and posts it to `/creator/v2.1/builder/<account>/import`. Creator doesn't rebuild pages from that folder. The plugin CLI from extension 1.0.0 posts the `.ds` text to `/api/v2/<account>/application`, and pages work | No error: `code 3000`, but every page shows "Unable to retrieve the page", won't open in the page builder, and the app's export fails (`code 2930`). Seen 25 Nov 2026 on 6 apps, including one of Creator's own exports wrapped in a `.zds`. Apps without pages are fine either way | Create apps that have pages through the `.ds`-text endpoint (plugin CLI ≥ 1.0.0 `zcreator upload <packed>.ds`). If one was created through `.zds`, its pages can only be recreated in the builder (delete the broken page first, same link name) | DRAXIS vendors the extension-1.0.0 CLI since 25 Nov 2026 (`zcUpload` posts the packed `.ds`) |
| 25 | **The 0.1.0 `update` couldn't change pages.** It blanked page content too. The 1.0.0 CLI (`upload --update`) doesn't blank pages; not yet tested live on a page | `code 5030` "SAXParseException; Premature end of file", for any page, even an unchanged one | Change pages in the builder, or with a CLI that sends page content | — |
| 26 | **Duplicate custom action names in one report block are refused on import.** Duplicating or editing report buttons in the Creator UI leaves copies (workflows named `X_`, `X_1`, display name ending " --"), and the live app keeps working. Creator's own export of such an app can't be re-imported | `code 3200`/`5030` "Custom action with the name '<name>' already exists in this report", with a line number. Seen in a live app with three repeated actions in one report | Before uploading, scan each report block for repeated `custom action "<name>"`. Keep the original `Btn_*` action, delete the duplicate blocks, and leave their unused workflow definitions alone (harmless) | — |
| 27 | **The 1.0.0 CLI's `upload --update` refuses workflows, permissions and per-device layouts.** It builds forms, reports and pages, but stops before sending when a changed file is a workflow (form, field or schedule), a permission or a device layout. The 0.1.0 `update` builds those (proven on every live round before 25 Nov 2026) but blanks pages (rule 25) | Exit 1, nothing sent: "These changed files need sections this update path cannot build yet (workflows, permissions and per-device layouts) … Refusing rather than pushing a partial update" (25 Nov 2026) | Split the update: pages through 1.0.0 `upload --update`, everything else through 0.1.0 `update` (kept at `engine/vendor/zoho-creator-0.1.0-zds`). Two pushes when a change has both; stop if the first fails | `zcUpdate` in `src/zcreator.js` |
| 28 | **A workflow is turned off in DS, not by hand:** `status = inactive` in its header (formWorkflows.md §4.2). Creator keeps the line and re-files it after `record event` on export | None: the planner had called it "a Creator setting a person must change" (25 Nov 2026) | Plan it as the `disable_workflow` op (no AI); `enable: true` removes the line | ops `disable_workflow` |
| 29 | **New pages in the web menu must reach Creator before the menu does.** The 0.1.0 `update` sends `devices/web/menu-sections.ds` but blanks pages (rule 25), so a menu that names a page Creator doesn't have yet is refused | `code 5030` "NullPointerException: … PageDSBean.setAppDeviceWebSectionBean … because \"pageBuilderBean\" is null" (27 Nov 2026) | Push 1 without the new `page` menu entries → push 2 the pages → push 3 the full menu | — |
| 30 | **Creator type-checks function arguments strictly; the compiler doesn't.** `thisapp.x.f(…, n.count() + " vendors")` into a `string` parameter, and `text.subString(0, min(a,b))`, both compile | `code 5030` "Data type of argument at index '5' of the function 'logEvent' did not match the required data type of 'STRING'" / "…index '2' of the function 'subString' … '[NUMBER]'" (line in `WORKFLOW.ds`) | Start built strings with `"" + …`; truncate with an `if(x.length() > 255)` instead of `min()` | — |
| 31 | **1.0.0 `upload --update` can't parse pages in the split download form** (`<page … />` header + `<file name:workspace.dshtml/>` include). It also refuses the `content/*.dshtml` paths as `page_asset` | `code 5030` "MismatchedTokenException(826!=783)" — even for an unchanged page | In a temp copy, rewrite each `pages/<P>/<P>.ds` with its `page <P> { … Content="…" }` block from the packed `.ds` (tabs de-indented two levels), then `--only pages/<P>/<P>.ds,…` | — |
| 32 | **A menu-only change produces nothing in 0.1.0 `update`** | "Nothing to update: the changed files produced no section: devices/web/menu-sections.ds" | Send it together with one unchanged form file | — |
| 33 | **After pushing from a folder whose git history was replaced**, `changes` can't compare (`The recorded deploy commit … is not in the repository`) | exit 2 | Re-download the app into the working folder after the deploy to get a clean baseline | — |
| 34 | **A new field can't reuse an existing field's link name.** Asked to "add a Department lookup" to a form that already has a `Department` dropdown, the build tried a second `Department`; and an update can't turn the dropdown into a lookup (rule 22) | The DS route refused: "Zoho Creator does not allow adding a new field with the same link name (`Department`) … the update will be rejected" (2 Dec 2026) | Add the new field under its own link name (`Department_Lookup`) with the same display name, and tell the user to remove the old field in Creator by hand if it's no longer needed (its data stays). The change planner now does this (`resolveFieldClash`), and `add_field` takes a `link_name` | `edit/planner.js` `resolveFieldClash`, `ops.js` addField |
| 35 | **A currency field's type is its ISO code.** `type = currency` compiles locally, but Creator refuses the update with no detail | `code 5030` "ApplicationException: An error has occurred. Please contact support" with no line (3 Dec 2026; found by pushing form, workflows and report separately) | Write `type = USD` (or the app's own code; docs `forms/fields/currency_codes.md`). DRAXIS rewrites `type = currency` to the code the app already uses | `autofix.js` `currency-type` |
| 13 | A choice field with no options is suspicious | Field is unusable in the live app | Give dropdown/radio/multi-select fields options (warning only) | `choice-empty` |

## Fixed in code before any AI fix round

When the web console changes an app, `web/server/src/edit/autofix.js` corrects these known
mistakes itself, then compiles; only what's left goes to an AI fix round. It runs only on
what the change touched (new or changed field blocks, files the change wrote), never on
Creator's own exported code (rule 15).

| Mistake | Caught by | Fix |
|---|---|---|
| Field `row` isn't its section's row (rule 0) | nothing (compiles) | set the section's row |
| `type = multiline` / `dropdown` / `radio` / … (not DS names) | nothing (compiles) | the DS name (`textarea`, `picklist`, `radiobuttons`, …); `currency` is left to the AI (needs an ISO code) |
| `must have` inside the brackets, `required = true` | compiler: "must have a 'type' attribute" / "Attribute 'required' is not supported" | `must have` before the field name |
| `displayName` in a form, `displayname` in a report | nothing (compiles) | forms lowercase, reports camel case |
| `height = 100` | nothing (compiles) | `100px` |
| `layout` on a field that isn't radio/checkboxes | compiler: "Attribute 'layout' is not supported" | removed |
| Any other unsupported attribute | compiler: "Attribute 'X' is not supported for field type 'Y'" | removed |
| New multi-line/rich text without height, new radio/checkboxes without layout, display name with underscores | nothing (team rules) | team defaults |
| `sort by Title ascending` on one line | compiler: "Expecting '(', Found 'Title'" | the `sort by ( … )` block |
| An icon name that doesn't exist | compiler: "Invalid icon 'x'" | `files-paper` |
| Rules 17, 18, 19 (workflow tasks with computed text, `sendmail ( )` in Deluge, emailing a person field) | validator | rewritten as the rule says |
| A report column written as a bare link name (`Due_Date`), so users see the underscore | nothing (compiles; Creator shows the header as written) | `Due_Date as "Due Date"` in the report and its layouts' `fields` lists; only columns the change added (team rule, creator-conventions.md) |

## Finding the line Creator names

`update` sends a package of merged files, and Creator's line numbers point into those,
not into your fragments. The CLI saves the exact package under
`<workspace>/miscellaneous/<app-link-name>/ds/` (`APP.ds`, `WORKFLOW.ds`, `DEVICE_WEB.ds`, …):
open the file the error is about (a workflow error → `WORKFLOW.ds`) and go to that line.
Creator stops at the first error, so after fixing it, check the rest of the same file
against rules 17–19 before sending again.

## Reading a 3200

1. If the message names a line, component or field, fix that fragment, re-pack and retry.
2. If it says the name already exists, see rule 4.
3. If it names nothing ("A problem encountered while creating the application"), check
   rule 0 and rules 1–3 and 9–12. If they all pass, stop re-uploading (rule 14) and try
   another account you know can create apps. See "Resolved" below. Those are the ones the compiler doesn't catch. Don't re-upload
   unchanged content to "see what happens". Each attempt can create a real app.

## Duplicating an existing app (worked 25 Nov 2026)

1. **Start from the live app.** Apps get edited in the Creator UI, so local copies go stale
   (one live app had 4 pages and many workflows the local folder lacked).
   `zcreator list_apps`, then `zcreator download <link-name>` into an empty folder.
2. **Upload the raw export `.ds`, not a re-pack of the fragments.** Change only the
   `application "<name>"` line. In Creator's export it is line 6 and starts with a space,
   so `^application` doesn't match. Check that the diff is that one line, and that no
   other reference to the old name or link name is left.
3. **Don't fix diagnostics first.** The compiler reports ~130 errors on a live export
   (undefined variables in pages, unquoted `bgColor` on `<dsp>`, invalid icons, unmapped
   forms on phone/tablet, custom actions missing from menu blocks). They're left over from
   UI edits, and Creator accepts them on import. Fixing them is scope creep.
4. **Fix only what Creator refuses** (rule 26 is the usual one), then upload as a new app
   through the `.ds`-text endpoint (rule 24): `zcreator upload /abs/path/<New>.ds`.
5. **After `code 3000`:** `list_apps` to get the new link name. Replace the working folder
   with a fresh `zcreator download <new-link>`, because the old fragments still hold the
   duplicates. Later changes go through `upload <packed>.ds --update --name <new-link>
   --only <paths from zcreator changes>`.
6. **A new version starts with no data.** Ask whether to copy records from the previous
   version.
7. **One upload per app.** A bare upload of an existing app creates a copy with `1` appended
   and still says `code 3000`. Never upload test apps to diagnose. Ask the user first, and
   let them delete apps.

## Resolved: account that couldn't take new apps (November 2026)

On one account, an app and its `_1` and `_2` names all failed with the generic 3200
and left names reserved, while `list_apps` showed 0 apps. **The same app then deployed
first time (`code 3000`) to another account.** So the app was fine, and the
generic 3200 came from the account: most likely no permission to create apps there, or
an app limit.

Lesson: when the generic 3200 persists after rules 0–13 pass, deploy to another account
you know can create apps (Settings → Creator account) before changing the app. If it
works there, the first account is the problem.
