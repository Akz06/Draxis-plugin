# DRAXIS Deluge Patterns

> ✏️ **This file is DRAXIS's memory of what works.** Replace and extend these starters with
> snippets your team has tested in real builds.
> Each pattern has a **name** — Blueprints reference it in `workflows[].pattern`.
> Status tags: `✅ tested` (verified by the team) · `🟡 starter` (verify before relying on it).

---

## fetch_single_record  🟡 starter
Get one related record safely.
```deluge
// Purpose: fetch the patient linked on this form
patient = Patient_Registration[ID == input.Patient];
if(patient.count() > 0)
{
	patientName = patient.Patient_Name;
}
```

## insert_related_record  🟡 starter
Create a record in another form when this one is saved (trigger: on_success, create).
```deluge
// Purpose: create the first consultation when a patient is registered
newId = insert into Consultation
[
	Added_User = zoho.loginuser
	Patient = input.ID
	Status = "Scheduled"
	Consultation_Date = zoho.currentdate
];
```

## update_related_record  🟡 starter
```deluge
// Purpose: mark the parent case as Closed when the final step is saved
parent = Patient_Case[ID == input.Patient_Case];
if(parent.count() > 0)
{
	parent.Status = "Closed";
}
```

## validate_and_block  🟡 starter
Trigger: on_validate.
```deluge
// Purpose: block save if consent is not captured
if(input.Consent_Given == false)
{
	alert "Consent must be captured before saving.";
	cancel submit;
}
```

## show_hide_on_input  🟡 starter
Trigger: on_user_input on the controlling field.
```deluge
// Purpose: show referral fields only when Source is Referral
if(input.Source == "Referral")
{
	show Referred_By;
}
else
{
	hide Referred_By;
	input.Referred_By = null;
}
```

## send_email_on_create  🟡 starter
Trigger: on_success, create. Recipient comes from data, never hard-coded.
```deluge
// Purpose: notify the assigned doctor of a new registration
doctor = Doctor[ID == input.Assigned_Doctor];
if(doctor.count() > 0 && doctor.Email != null)
{
	sendmail
	[
		from :zoho.adminuserid
		to :doctor.Email
		subject :"New patient registered"
		message :"A new patient has been assigned to you. Please check the Doctor Today Queue report."
	]
}
```

## loop_and_update  🟡 starter
For schedules or functions.
```deluge
// Purpose: mark yesterday's unattended appointments as No Show
for each appt in Consultation[Status == "Scheduled" && Consultation_Date < zoho.currentdate]
{
	appt.Status = "No Show";
}
```

## call_function  🟡 starter
```deluge
// Purpose: keep logic reusable in a namespaced function
thisapp.draxis.sendDoctorAlert(input.ID);
```

## call_external_api  🟡 starter
Always through a Creator Connection — never paste API keys into scripts.
```deluge
// Purpose: call an external REST API
headers = Map();
headers.put("Content-Type", "application/json");
body = Map();
body.put("reference", input.ID.toString());
response = invokeUrl
[
	url :"https://example.com/api/endpoint"
	type :POST
	parameters :body.toString()
	headers :headers
	connection :"example_connection"
];
info response;
```

---

## How to add a pattern
1. Copy a script that worked in a real build.
2. Strip client-specific names and any data.
3. Add it here with a name, purpose, trigger and `✅ tested`.
4. Mention which project it came from in a comment (optional but helpful).
