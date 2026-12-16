/* patients-page - main page, search, filter, sort and delete */

// elements on this page
const patientTable = document.getElementById("patientTable");
const patientTableBody = document.getElementById("patientTableBody");
const tableCaption = document.getElementById("tableCaption");
const emptyMessage = document.getElementById("emptyMessage");
const noMatchesBox = document.getElementById("noMatches");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");
const filterSex = document.getElementById("filterSex");
const filterBmi = document.getElementById("filterBmi");
const filterAge = document.getElementById("filterAge");
const clearFiltersButton = document.getElementById("clearFiltersButton");
const noMatchesClearButton = document.getElementById("noMatchesClearButton");
const loadSamplesButton = document.getElementById("loadSamplesButton");
const clearAllButton = document.getElementById("clearAllButton");


// state
const savedData = loadPatientsFromLocalStorage();
let patients = savedData.patients;
let nextPatientNumber = savedData.nextPatientNumber;

/**
 * Adds a table cell with the text to a row.
 * textContent so anything typed in shows as plain text
 */
function addCell(row, text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    row.appendChild(cell);
    return cell;
}

/** builds a table row for one patient, with age, bmi and category worked out */
function createPatientRow(patient, today) {
    const fullName = `${patient.firstName} ${patient.lastName}`;
    const bmi = calculateBmi(patient.heightCm, patient.weightKg);
    const category = getBmiCategory(bmi);

    const row = document.createElement("tr");

    const idCell = addCell(row, patient.patientId);
    idCell.className = "cell-id";
    const nameCell = addCell(row, fullName);
    nameCell.className = "cell-name";
    addCell(row, formatDate(patient.dateOfBirth));
    addCell(row, calculateAge(patient.dateOfBirth, today));
    addCell(row, patient.sex);
    addCell(row, formatBmi(bmi));

    const categoryCell = addCell(row, "");
    categoryCell.appendChild(createBmiBadge(category));

    // view and edit go to other pages so they're links
    // delete does something on this page so it's a button
    const actionsCell = addCell(row, "");
    actionsCell.className = "cell-actions";

    const viewLink = document.createElement("a");
    viewLink.className = "button button-secondary button-small";
    viewLink.href = `html/patient.html?id=${patient.patientId}`;
    viewLink.textContent = "View";
    viewLink.setAttribute("aria-label", `View ${fullName}`);
    actionsCell.appendChild(viewLink);

    const editLink = document.createElement("a");
    editLink.className = "button button-secondary button-small";
    editLink.href = `html/patient-form.html?id=${patient.patientId}`;
    editLink.textContent = "Edit";
    editLink.setAttribute("aria-label", `Edit ${fullName}`);
    actionsCell.appendChild(editLink);

    return row;
}

/** shows the patients passed in, deals with none saved vs none matching */
function displayPatients(visiblePatients, today) {
    // clear the old rows first so nothing shows twice
    patientTableBody.innerHTML = "";

    for (const patient of visiblePatients) {
        patientTableBody.appendChild(createPatientRow(patient, today));
    }

    const noPatientsSaved = patients.length === 0;

    patientTable.hidden = visiblePatients.length === 0;
    emptyMessage.hidden = !noPatientsSaved;

    if (noPatientsSaved) {
        resultsCount.textContent = "No patients stored yet";
    } else if (patients.length === 1) {
        resultsCount.textContent = `Showing ${visiblePatients.length} of 1 patient`;
    } else {
        resultsCount.textContent = `Showing ${visiblePatients.length} of ${patients.length} patients`;
    }
}

/** redraws the page from the current state */
function refreshList() {
    const today = new Date();
    updateHeaderCount(patients.length);
    displayPatients(patients, today);
}

// start up
showWaitingMessage();
showStorageProblem(savedData.status);
refreshList();
