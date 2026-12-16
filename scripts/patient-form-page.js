/* patient-form-page - add and edit patient page */

// elements on this page
const formCard = document.getElementById("formCard");
const formHeading = document.getElementById("formHeading");
const editLabel = document.getElementById("editLabel");
const idNote = document.getElementById("idNote");
const notFoundBox = document.getElementById("notFound");
const notFoundMessage = document.getElementById("notFoundMessage");
const patientForm = document.getElementById("patientForm");
const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const dateOfBirthInput = document.getElementById("dateOfBirth");
const sexFemaleInput = document.getElementById("sexFemale");
const sexMaleInput = document.getElementById("sexMale");
const heightInput = document.getElementById("height");
const weightInput = document.getElementById("weight");
const mobileInput = document.getElementById("mobile");
const emailInput = document.getElementById("email");
const healthInfoInput = document.getElementById("healthInfo");
const nextIdText = document.getElementById("nextId");
const saveButton = document.getElementById("saveButton");
const cancelLink = document.getElementById("cancelLink");
const errorSummary = document.getElementById("errorSummary");
const errorSummaryHeading = document.getElementById("errorSummaryHeading");
const errorSummaryList = document.getElementById("errorSummaryList");

// fields that get validated, each has a "<name>Field" and "<name>Error" id in the html
const checkedFields = ["firstName", "lastName", "dateOfBirth", "sex", "height", "weight", "mobile", "email"];

// state, loaded from storage
const savedData = loadPatientsFromLocalStorage();
let patients = savedData.patients;
let nextPatientNumber = savedData.nextPatientNumber;

// null when adding, or the id being edited
const editingPatientId = getPatientIdFromAddress();

/** returns "Female" or "Male" depending on which radio is ticked, "" if neither */
function getSelectedSex() {
    const checkedOption = document.querySelector('input[name="sex"]:checked');

    if (checkedOption === null) {
        return "";
    }
    return checkedOption.value;
}

/** reads all the fields into one object, trimmed */
function readFormValues() {
    return {
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim(),
        dateOfBirth: dateOfBirthInput.value.trim(),
        height: heightInput.value.trim(),
        weight: weightInput.value.trim(),
        sex: getSelectedSex(),
        mobile: mobileInput.value.trim(),
        email: emailInput.value.trim(),
        healthInfo: healthInfoInput.value.trim()
    };
}

/** puts a patient's details in the form ready to edit */
function fillForm(patient) {
    firstNameInput.value = patient.firstName;
    lastNameInput.value = patient.lastName;
    dateOfBirthInput.value = patient.dateOfBirth;
    sexFemaleInput.checked = patient.sex === "Female";
    sexMaleInput.checked = patient.sex === "Male";
    heightInput.value = String(patient.heightCm);
    weightInput.value = String(patient.weightKg);
    mobileInput.value = formatMobile(patient.mobile);
    emailInput.value = patient.email;
    healthInfoInput.value = patient.healthInfo;
}

/** switches the page to edit mode, the id is shown as text so it can't be changed */
function setUpEditMode(patient) {
    const fullName = `${patient.firstName} ${patient.lastName}`;

    document.title = `Edit ${fullName} | Patient Record System`;
    editLabel.hidden = false;
    formCard.className = "card form-card-editing";
    formHeading.textContent = `Editing patient ${patient.patientId}`;
    idNote.textContent = `Patient ID ${patient.patientId} can't be changed.`;
    saveButton.textContent = "Save changes";
    cancelLink.href = `patient.html?id=${patient.patientId}`;

    // you get to editing from the patients list so Patients is the current page link
    document.getElementById("navAddLink").removeAttribute("aria-current");
    document.getElementById("navPatientsLink").setAttribute("aria-current", "page");

    fillForm(patient);
}

/** shown when the address asks to edit a patient that isn't stored */
function showPatientNotFound(patientId) {
    document.title = "Patient not found | Patient Record System";
    notFoundMessage.textContent = `We couldn't find patient ${patientId}. They may have been deleted.`;
    formCard.hidden = true;
    notFoundBox.hidden = false;
}

/** hides all the error messages, red borders and the summary */
function clearFieldErrors() {
    for (const fieldName of checkedFields) {
        const field = document.getElementById(`${fieldName}Field`);
        const errorMessage = document.getElementById(`${fieldName}Error`);

        field.className = "field";
        errorMessage.textContent = "";
        errorMessage.hidden = true;

        const inputs = field.querySelectorAll("input");
        for (const input of inputs) {
            input.removeAttribute("aria-invalid");
        }
    }

    errorSummary.hidden = true;
    errorSummaryList.innerHTML = "";
}

/**
 * Shows each problem by its field and a summary at the top with links to them.
 * Focus goes to the summary so keyboard and screen reader users know
 */
function showFieldErrors(errors) {
    clearFieldErrors();

    for (const error of errors) {
        const field = document.getElementById(`${error.field}Field`);
        const errorMessage = document.getElementById(`${error.field}Error`);
        const inputs = field.querySelectorAll("input");
        const firstInput = inputs[0];

        // show the message by the field and give it a red border
        field.className = "field field-error";
        errorMessage.textContent = error.message;
        errorMessage.hidden = false;

        // tell screen readers it has a problem
        for (const input of inputs) {
            input.setAttribute("aria-invalid", "true");
        }

        // link in the summary that goes to the field
        const listItem = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${firstInput.id}`;
        link.textContent = error.message;
        link.addEventListener("click", function (event) {
            event.preventDefault();
            firstInput.focus();
        });
        listItem.appendChild(link);
        errorSummaryList.appendChild(listItem);
    }

    if (errors.length === 1) {
        errorSummaryHeading.textContent = "There is 1 problem with this patient record";
    } else {
        errorSummaryHeading.textContent = `There are ${errors.length} problems with this patient record`;
    }

    errorSummary.hidden = false;
    errorSummary.focus();
}

/** adds a new patient and only accepts it if the save worked, then goes to their page */
function addPatient(formValues) {
    // 1. make the new patient and a new list
    const newPatient = createPatient(formValues, nextPatientNumber, new Date());
    const proposedPatients = addPatientToList(patients, newPatient);
    const proposedNextNumber = nextPatientNumber + 1;

    // 2. save the list and counter
    const saved = savePatientsToLocalStorage(proposedPatients, proposedNextNumber);

    // 3. only accept it if it saved
    if (saved) {
        patients = proposedPatients;
        nextPatientNumber = proposedNextNumber;
        saveStatusMessage(`Patient ${newPatient.patientId} (${newPatient.firstName} ${newPatient.lastName}) added.`, "success");
        window.location.href = `patient.html?id=${newPatient.patientId}`;
    } else {
        showMessage("Couldn't save to this browser, so nothing was changed. Please try again.", "error");
    }
}

/** saves the edits (prepare, save, accept), id and createdAt stay and only updatedAt changes */
function updatePatient(formValues) {
    // 1. make a new list with a new object for this patient
    const proposedPatients = updatePatientInList(patients, editingPatientId, formValues, new Date());

    // 2. save (counter doesn't change when editing)
    const saved = savePatientsToLocalStorage(proposedPatients, nextPatientNumber);

    // 3. only accept it if it saved
    if (saved) {
        patients = proposedPatients;
        saveStatusMessage(`Changes to ${editingPatientId} (${formValues.firstName} ${formValues.lastName}) saved.`, "success");
        window.location.href = `patient.html?id=${editingPatientId}`;
    } else {
        showMessage("Couldn't save to this browser, so nothing was changed. Please try again.", "error");
    }
}

/** runs on submit, validates first and stops if anything's wrong */
function handleFormSubmit(event) {
    // stop the form reloading the page
    event.preventDefault();

    const formValues = readFormValues();

    // validate before creating anything
    const errors = validatePatient(formValues, new Date());
    const formIsValid = errors.length === 0;

    if (!formIsValid) {
        showFieldErrors(errors);
        return;   // stop here, nothing created or saved
    }

    clearFieldErrors();

    if (editingPatientId === null) {
        addPatient(formValues);
    } else {
        updatePatient(formValues);
    }
}

// start up
updateHeaderCount(patients.length);
showStorageProblem(savedData.status);

if (editingPatientId === null) {
    nextIdText.textContent = createPatientId(nextPatientNumber);
} else {
    const patientToEdit = findPatientById(patients, editingPatientId);
    if (patientToEdit === null) {
        showPatientNotFound(editingPatientId);
    } else {
        setUpEditMode(patientToEdit);
    }
}

patientForm.addEventListener("submit", function (event) {
    handleFormSubmit(event);
});
