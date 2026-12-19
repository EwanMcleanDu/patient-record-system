# Patient Record System

GA21011 Web Development I coursework, University of Dundee, 2026/27.

A browser-only app for a GP surgery to add, find, view, edit and delete **fictional** patient records, and see statistics about them. Plain HTML, CSS and JavaScript, with no frameworks or libraries. Records are saved in the browser's Local Storage.

**Live site:** https://ewanmcleandu.github.io/patient-record-system/

**Use fictional details only.** Never enter real patient information.

## Pages

| Page | File | What you can do |
|---|---|---|
| Patients (home) | `index.html` | Search, filter and sort patients; view, edit or delete one; load sample patients; clear all data |
| Add or edit patient | `html/patient-form.html` | Add a patient, or edit one with `?id=P0001`. Every field is checked before saving |
| Patient details | `html/patient.html?id=P0001` | The full record with age, BMI and BMI category |
| Statistics | `html/statistics.html` | Total patients, average BMI by sex, patients in each BMI category, female patients aged 50 or over |
| Help | `html/help.html` | How to use the app |

## Running it

Open `index.html` in a browser. Or, from this folder, run a local server:

```
python -m http.server 8000
```

then go to `http://localhost:8000`.

To try it with example data, choose **Load sample patients** on the Patients page. All 8 samples are made up, with phone numbers from Ofcom's range for drama and email addresses at example.com.

## How it works

- Each page loads the saved records from Local Storage when it opens, so the stored data is always the single source of truth.
- All patients and the ID counter are saved together under one key, `patientRecordSystem`.
- Every change is prepared on a copy and only kept if the save works, so a failed save changes nothing.
- Age, BMI and BMI category are worked out when shown, never stored. BMI is shown to one decimal place, and the category uses that rounded figure.
- Patient IDs (P0001, P0002...) are never reused, even after deleting or clearing all data.
- If saved data can't be read, it's kept as a backup and never written over.

## Folder structure

```
index.html            Patients page
html/                 the other four pages
css/style.css         one stylesheet for every page
scripts/              shared scripts (storage, records, calculations, validation, display)
                      plus one script per page
assets/favicon.svg
```

## Accessibility

Skip link, labelled form fields, an error summary that links to each problem, visible focus, full keyboard use, 44px touch targets, and a phone layout where the patient table becomes cards.
