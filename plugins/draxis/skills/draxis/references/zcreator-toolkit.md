# DRAXIS Build Toolkit — zcreator

DRAXIS no longer builds through guesswork or an abstract "Creator MCP". It builds the way
the Zoho Creator team builds: Creator apps are written as **Deluge Script (DS) fragment
files**, compiled locally by a bundled Deluge compiler, packed into one `.ds`, and pushed
to a live account with the `zcreator` CLI. This file is the Engine's contract with that
toolkit. Read it before Phase 4 (Build).

---

## 0. Locate the toolkit (do this ONCE per session)

The toolkit is Zoho's official Creator plugin. It is not shipped with DRAXIS (Zoho's licence
forbids it), so find it on this computer. The script sits in this skill's own folder, next to
`SKILL.md`; run it by absolute path:
```sh
node "<folder of SKILL.md>/scripts/find-toolkit.mjs"
```
It prints the paths to use everywhere below. Reuse the exact strings: shell variables do not
survive between commands.

| Printed | Used below as | What it is |
|---|---|---|
| `KIT=` | `<KIT>` | the toolkit's root folder |
| `CLI=` | `"<KIT>/scripts/zohocreator"` | the CLI, always run by absolute path, quoted. On Windows this is `zohocreator.cmd`: use the printed path |
| `DOCS=` | `<DOCS>` | the complete DS reference, read from disk |
| `COMPONENTS=` | | the ZCS component library |
| `JAVA=` | | the Java version, or what to install |

**Exit 3 means the toolkit isn't installed.** Show the user the install steps it printed and
stop. Don't install it for them unasked, and don't use an older copy it lists: those use
other commands and download every page empty.

Use the CLI wrapper, not the `.js` file under it: the wrapper keeps the Zoho login separate
from other tools.

**Confirm the toolkit before building:**
```sh
"<KIT>/scripts/zohocreator" --version
```
If that prints nothing, say so and stop — without the compiler you cannot validate, and a
build you cannot validate is worse than no build.

`deploy-learnings.md` rules 24, 25, 27, 29, 31 and 32 are about the older CLIs and don't
apply to this toolkit, which sends pages, workflows, permissions and device layouts together.
(This one also prints version `0.1.0`; the finder tells them apart by their folders.) The other
rules still apply; where they say `upload`, `update` or `download`, read `create-app`,
`update-app` or `import-app`.

---

## 1. Requirements

| Need | Requirement | Check |
|---|---|---|
| Run the CLI | Node 18+ | `"<KIT>/scripts/zohocreator" --version` |
| Compile Deluge | Java 21+ (installed, or `JAVA_BIN`) | first `diagnostics` run; the CLI does not install it |

The **first** `diagnostics` call downloads the compiler itself (about 4 MB) and can
take a minute or more with no output. Give it a generous timeout; do not kill it.

---

## 2. The command map (DRAXIS phase → zcreator command)

| DRAXIS phase | What you run | Notes |
|---|---|---|
| Phase 4 — Build | write `.ds` fragment files under `<APP>/components/…` | one component per file; see §3 |
| Phase 5 — Verify (local) | `"<KIT>/scripts/zohocreator" diagnostics <APP>/components` | exit 0 = clean, 1 = errors. **Always.** |
| Pack | `"<KIT>/scripts/zohocreator" pack <APP>` | writes `<APP>/<AppName>.ds` |
| Deploy NEW app | `"<KIT>/scripts/zohocreator" create-app <APP>` | **CREATES. Never run twice.** |
| Change existing app | `"<KIT>/scripts/zohocreator" changes <APP>` then `… update-app <APP> --name <app-link-name> --only <paths>` | sends only changed fragments |
| Pull an existing app | `"<KIT>/scripts/zohocreator" import-app <app-link-name>` | fetch + split into fragments |
| List account apps | `"<KIT>/scripts/zohocreator" list-apps` | add `--json` to parse |
| Split a packed `.ds` | `"<KIT>/scripts/zohocreator" split <file>.ds` | offline, no login |
| ZCS UI components | `"<KIT>/scripts/zohocreator" components list [filter]` / `… get <id>` | for pages/dashboards |
| Integration connectors | `"<KIT>/scripts/zohocreator" connectors [name]` | no login needed |

`login`/`logout`/`status` manage the account session. `create-app`, `update-app`, `import-app` and
`list-apps` touch the live account — the DRAXIS confirmation gate (§5) applies to all four.

---

## 3. Fragment layout (where each component file goes)

Paths are relative to the app folder `<APP>` (which DRAXIS names after the blueprint's
`target_app`). This is the authoritative layout the packer understands.

```
<APP>/
  components/
    <FormName>/
      form/<FormName>.ds                         -- fields, layout, actions
      form/record-template/<Name>.ds             -- print templates (optional)
      workflows/form-workflows/<FormName>_On_Success.ds
      workflows/form-workflows/<FormName>_On_Validate.ds
      workflows/form-workflows/<FormName>_On_Load.ds
      workflows/field-workflows/<FieldName>_On_User_Input.ds
      workflows/approval-workflows/<ApprovalName>.ds
      workflows/form-schedules/<FormName>_Schedule.ds
      reports/<ReportName>/<ReportName>.ds
      reports/<ReportName>/devices/web.ds        -- per-report device layout
  pages/<PageName>/<PageName>.ds
  pages/<PageName>/content/<PanelName>.ds        -- panels/charts/snippets
  library/functions/deluge/<FunctionName>.ds     -- reusable functions
  library/functions/deluge/<Namespace>/<Fn>.ds   -- e.g. draxis/sendDoctorAlert.ds
  library/integrations/connections/<ConnName>.ds
  library/widgets/<WidgetName>/…                 -- custom widgets (interactive UI)
  permissions/<ProfileName>.ds                   -- one profile block per file
  permissions/roles.ds                           -- role hierarchy (if needed)
  devices/web/forms.ds                           -- form→label mappings
  devices/web/menu-sections.ds                   -- navigation + icons
  devices/web/theme.ds                           -- mandatory theme file
  common/customization.ds                        -- app icon; always write it (`<DOCS>/customization.md`)
  common/app-settings.ds                         -- date/time/zone (if needed)
  .zcreator/                                      -- CLI manifest; LEAVE ALONE
```

`pages/`, `library/`, `permissions/`, `devices/` and `common/` sit **beside** `components/`,
not inside it. Inside it, the compiler reports "Mandatory UI file … is missing".

**Build order** (so lookups resolve): lookup-target forms → forms with lookups/subforms →
reports → workflows/functions → pages → permissions → device/menu config.

---

## 4. MANDATORY: read the docs before writing Deluge or DS

The 752 docs are **local and fast**. Before writing or editing any fragment, in the SAME
turn, read the index for that area, then the specific pages it links. Never write DS or
Deluge from memory.

- Start at `<DOCS>/index.md`.
- Area indexes: `<DOCS>/forms/index.md`, `<DOCS>/reports/index.md`,
  `<DOCS>/workflows/index.md`, `<DOCS>/pages/index.md` (`page/index.md`),
  `<DOCS>/permissions/index.md`, `<DOCS>/devices/index.md`, `<DOCS>/deluge/index.md`.
- Also read the matching `tips.md` in the same batch — they encode real-case pitfalls.
- Search when unsure of a filename: `grep -rni "<pattern>" <DOCS> | head -50`.

DRAXIS's own `deluge-patterns.md` still applies: prefer a listed pattern; mark anything
else `// DRAXIS-UNVERIFIED`. But now you can *verify* it — compile it with `diagnostics`
before calling it done, and if it compiles clean, note it as a candidate `✅ tested`
pattern in the Phase 6 report.

---

## 5. Deploy safety (hard rules, enforced by DRAXIS)

1. **`create-app` CREATES — only once, ever.** Uploading an app that already exists makes a
   silent duplicate (`<name>1`) and still returns `code 3000`. After the first successful
   upload, every later push is `update-app`.
2. **`update-app` changes an existing app in place** (`update-app <APP>
   --name <app-link-name> --only <paths>`). Get the changed paths from
   `zcreator changes <APP>`, feed them verbatim to `--only`. Take the link name from the
   app manifest (`appLinkName`); never guess it — if the CLI has none, run `list-apps`, show
   the user, and ask which app.
3. **Before every deploy (`create-app` or `update-app`), show the user the diff and ask.** An
   earlier "deploy it" does not authorize later changes.
4. **The account is not a test environment.** To test whether something is valid, compile
   it with `diagnostics` (local, free, creates nothing). Upload only when the app is correct
   and the user has agreed.
5. **Never delete/re-create a fragment or re-upload to "find out what's wrong."** On an
   `create-app` exit 1, read the engine's error trace, fix the named fragment, re-pack,
   re-upload. Same exact error four times → stop and report.

---

## 6. Exit codes (interpret before retrying)

| Exit | Meaning | Action |
|---|---|---|
| 0 | success (`code 3000` on upload/update) | — |
| 1 | DS/app content rejected | fix the fragment, re-pack, retry |
| 2 | bad invocation | fix the command |
| 3 | missing/bad config | redo `login`/profile |
| 4 | not logged in / expired | `zcreator login --dc production` |
| 5 | network / server 5xx | retry |

Never blindly retry exit 1 — the content is wrong, not the session.
