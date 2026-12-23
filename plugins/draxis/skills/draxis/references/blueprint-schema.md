# DRAXIS Blueprint Schema

The Blueprint is a single JSON file. It is the contract between the requirement and the build.
Keep it complete enough that two different FDEs would build the same app from it.

## Top level

```json
{
  "draxis_version": "1.0",
  "blueprint_version": 1,
  "status": "draft",                // draft | approved | built | superseded
  "approved_by": null,
  "client": "Example Clinic",       // client or "internal"
  "target_app": "draxis_sandbox",   // app link name to build into
  "app_display_name": "IVF Patient Intake",
  "summary": "One paragraph describing the app's purpose.",
  "roles": [],
  "forms": [],
  "reports": [],
  "workflows": [],
  "pages": [],
  "out_of_scope": [],
  "assumptions": [],
  "open_questions": []
}
```

## roles[]

```json
{ "name": "Front Desk", "description": "Registers patients", "permissions": {
    "Patient_Registration": ["add", "view", "edit"],
    "Consultations": ["view"]
} }
```

## forms[]

```json
{
  "link_name": "Patient_Registration",
  "display_name": "Patient Registration",
  "purpose": "Captures new patient details at first visit",
  "fields": [
    {
      "link_name": "Patient_Name",
      "label": "Patient Name",
      "type": "name",
      "required": true,
      "unique": false,
      "default": null,
      "options": null,
      "lookup": null,
      "notes": ""
    }
  ]
}
```

### Allowed field `type` values

| type | Creator field | Extra keys |
|---|---|---|
| `single_line` | Single Line | `max_chars` |
| `multi_line` | Multi Line | |
| `rich_text` | Rich Text | |
| `email` | Email | |
| `phone` | Phone | |
| `url` | URL | |
| `name` | Name | |
| `address` | Address | |
| `number` | Number | |
| `decimal` | Decimal | `decimals` |
| `currency` | Currency | `currency_code` |
| `percent` | Percent | |
| `date` | Date | |
| `datetime` | Date-Time | |
| `dropdown` | Drop Down | `options` (list) |
| `radio` | Radio | `options` |
| `multi_select` | Multi Select | `options` |
| `checkbox` | Checkbox | `options` |
| `decision_box` | Decision Box | |
| `lookup` | Lookup | `lookup: {"form": "...", "display_field": "...", "multiple": false}` |
| `subform` | Subform | `subform_fields: [ ...fields ]` |
| `file_upload` | File Upload | |
| `image` | Image | |
| `users` | Users | |
| `auto_number` | Auto Number | `prefix`, `start` |
| `formula` | Formula | `expression` |

If a requirement needs something not in this list, add it to `open_questions`.

## reports[]

```json
{
  "link_name": "All_Patients",
  "display_name": "All Patients",
  "form": "Patient_Registration",
  "type": "list",                   // list | kanban | calendar | timeline | pivot | summary
  "columns": ["Patient_Name", "Phone", "Status"],
  "filter": "Status != \"Closed\"",
  "group_by": null,
  "sort": [{ "field": "Added_Time", "order": "desc" }],
  "visible_to": ["Front Desk", "Admin"]
}
```

## workflows[]

```json
{
  "name": "Notify doctor on new registration",
  "form": "Patient_Registration",
  "trigger": "on_success",          // on_load | on_validate | on_success | on_user_input | on_delete | schedule | button | function
  "event": "create",                // create | edit | create_or_edit (form triggers only)
  "field": null,                    // for on_user_input
  "schedule": null,                 // for schedule: {"frequency": "daily", "time": "08:00"}
  "description": "Send email to assigned doctor with patient summary",
  "pattern": "send_email_on_create",  // name from deluge-patterns.md, or "custom"
  "deluge": "// optional: script draft"
}
```

## pages[]

```json
{ "link_name": "Front_Desk_Home", "display_name": "Front Desk Home",
  "components": ["count of today's registrations", "embedded All_Patients report"] }
```

## out_of_scope[] / assumptions[] / open_questions[]
Plain strings. Be honest — anything uncertain belongs here, not silently in the build.
