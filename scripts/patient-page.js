/* patient-page - patient details page */

// elements on this page
const notFoundBox = document.getElementById("notFound");
const notFoundMessage = document.getElementById("notFoundMessage");
const detailsBox = document.getElementById("patientDetails");
const editLink = document.getElementById("editLink");
const deleteButton = document.getElementById("deleteButton");

// state
const savedData = loadPatientsFromLocalStorage();
let patients = savedData.patients;
let nextPatientNumber = savedData.nextPatientNumber;
const selectedPatientId = getPatientIdFromAddress();

/** puts text in the element with this id */
function setText(elementId, text) {
    document.getElementById(elementId).textContent = text;
}

/** fills the page with one patient's details */
function displayPatientDetails(patient, today) {
    const fullName = `${patient.firstName} ${patient.lastName}`;
    const bmi = calculateBmi(patient.heightCm, patient.weightKg);
    const category = getBmiCategory(bmi);

    document.title = `${fullName} | Patient Record System`;

    setText("detailsIdLabel", `Patient ${patient.patientId}`);
    setText("detailsName", fullName);
    setText("detailDateOfBirth", formatDate(patient.dateOfBirth));
    setText("detailAge", calculateAge(patient.dateOfBirth, today));
    setText("detailSex", patient.sex);
    setText("detailMobile", formatMobile(patient.mobile));
    setText("detailEmail", patient.email);
    setText("detailHeight", `${patient.heightCm} cm`);
    setText("detailWeight", `${patient.weightKg} kg`);
    setText("detailBmi", formatBmi(bmi));

    const badgeHolder = document.getElementById("detailBmiBadge");
    badgeHolder.innerHTML = "";
    badgeHolder.appendChild(createBmiBadge(category));

    if (patient.healthInfo === "") {
        setText("detailHealthInfo", "None recorded.");
    } else {
        setText("detailHealthInfo", patient.healthInfo);
    }

    setText("recordTimes", `Created ${formatDateTime(patient.createdAt)}. Last updated ${formatDateTime(patient.updatedAt)}.`);

    editLink.href = `patient-form.html?id=${patient.patientId}`;

    notFoundBox.hidden = true;
    detailsBox.hidden = false;
}

/** asks to confirm before deleting, names the patient */
function confirmDelete(patient) {
    const fullName = `${patient.firstName} ${patient.lastName}`;

    openConfirmDialog({
        title: "Delete this patient record?",
        message: `This will permanently delete ${patient.patientId} ${fullName} (born ${formatDate(patient.dateOfBirth)}).`,
        confirmLabel: "Delete patient"
    }, function () {
        deletePatient(patient);
    });
}

/** deletes this patient (prepare, save, accept) then goes back to the list */
function deletePatient(patient) {
    // 1. prepare
    const proposedPatients = removePatientFromList(patients, patient.patientId);

    // 2. save (counter stays the same so the id is never reused)
    const saved = savePatientsToLocalStorage(proposedPatients, nextPatientNumber);

    // 3. only accept it if it saved
    if (saved) {
        patients = proposedPatients;
        saveStatusMessage(`Patient ${patient.patientId} (${patient.firstName} ${patient.lastName}) deleted.`, "success");
        window.location.href = "../index.html";
    } else {
        showMessage("Couldn't save to this browser, so nothing was changed. Please try again.", "error");
    }
}

/** shown when there's no id in the address or it isn't stored (a deleted patient for example) */
function showPatientNotFound(patientId) {
    if (patientId === null) {
        notFoundMessage.textContent = "No patient was chosen. Go back to the patient list and choose View on a patient.";
    } else {
        notFoundMessage.textContent = `We couldn't find patient ${patientId}. They may have been deleted.`;
    }
    detailsBox.hidden = true;
    notFoundBox.hidden = false;
}

// start up
setUpConfirmDialog();
showWaitingMessage();
showStorageProblem(savedData.status);
updateHeaderCount(patients.length);

const selectedPatient = findPatientById(patients, selectedPatientId);
if (selectedPatient === null) {
    showPatientNotFound(selectedPatientId);
} else {
    displayPatientDetails(selectedPatient, new Date());
    deleteButton.addEventListener("click", function () {
        confirmDelete(selectedPatient);
    });
}
