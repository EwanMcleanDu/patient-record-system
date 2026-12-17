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

// how the list is sorted and filtered at the moment (this page only, not saved)
let currentFilters = { searchText: "", sex: "all", bmiCategory: "all", ageBand: "all" };

/** true if the search text is in the id, first name, last name or full name, ignoring capitals */
function matchesSearch(patient, searchText) {
    const search = searchText.trim().toLowerCase();

    if (search === "") {
        return true;
    }

    const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
    return patient.patientId.toLowerCase().includes(search) ||
           fullName.includes(search);
}

/** true if the patient matches all the chosen filters, "all" lets everyone through */
function matchesFilters(patient, filters, today) {
    if (filters.sex !== "all" && patient.sex !== filters.sex) {
        return false;
    }

    if (filters.bmiCategory !== "all") {
        const category = getBmiCategory(calculateBmi(patient.heightCm, patient.weightKg));
        if (category !== filters.bmiCategory) {
            return false;
        }
    }

    if (filters.ageBand !== "all") {
        const ageBand = getAgeBand(calculateAge(patient.dateOfBirth, today));
        if (ageBand !== filters.ageBand) {
            return false;
        }
    }

    return true;
}

/** search, then filter, then sort, gives the patients to show */
function getVisiblePatients(today) {
    const matchingPatients = [];

    for (const patient of patients) {
        if (matchesSearch(patient, currentFilters.searchText) && matchesFilters(patient, currentFilters, today)) {
            matchingPatients.push(patient);
        }
    }

    return matchingPatients;
}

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

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button button-danger button-small";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${fullName}`);
    deleteButton.addEventListener("click", function () {
        confirmDelete(patient);
    });
    actionsCell.appendChild(deleteButton);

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
    const noneMatch = !noPatientsSaved && visiblePatients.length === 0;

    patientTable.hidden = visiblePatients.length === 0;
    emptyMessage.hidden = !noPatientsSaved;
    noMatchesBox.hidden = !noneMatch;

    if (noPatientsSaved) {
        resultsCount.textContent = "No patients stored yet";
    } else if (patients.length === 1) {
        resultsCount.textContent = `Showing ${visiblePatients.length} of 1 patient`;
    } else {
        resultsCount.textContent = `Showing ${visiblePatients.length} of ${patients.length} patients`;
    }
}

/** clears the search box and puts the filters back to All, sort stays as it is */
function clearFilters() {
    currentFilters = { searchText: "", sex: "all", bmiCategory: "all", ageBand: "all" };
    searchInput.value = "";
    filterSex.value = "all";
    filterBmi.value = "all";
    filterAge.value = "all";
    refreshList();
}

/** asks to confirm before deleting, names the patient */
function confirmDelete(patient) {
    const fullName = `${patient.firstName} ${patient.lastName}`;

    openConfirmDialog({
        title: "Delete this patient record?",
        message: `This will permanently delete ${patient.patientId} ${fullName} (born ${formatDate(patient.dateOfBirth)}).`,
        confirmLabel: "Delete patient"
    }, function () {
        deletePatient(patient.patientId);
    });
}

/**
 * Deletes one patient: make a list without them, save it, accept if it saved.
 * Counter is saved as it was so the id never gets given out again
 */
function deletePatient(patientId) {
    const patient = findPatientById(patients, patientId);

    // 1. prepare
    const proposedPatients = removePatientFromList(patients, patientId);

    // 2. save
    const saved = savePatientsToLocalStorage(proposedPatients, nextPatientNumber);

    // 3. only accept it if it saved
    if (saved) {
        patients = proposedPatients;
        refreshList();
        showMessage(`Patient ${patient.patientId} (${patient.firstName} ${patient.lastName}) deleted.`, "success");
    } else {
        showMessage("Couldn't save to this browser, so nothing was changed. Please try again.", "error");
    }
}

/** redraws the page from the current state */
function refreshList() {
    const today = new Date();
    updateHeaderCount(patients.length);
    displayPatients(getVisiblePatients(today), today);
}

// event listeners
searchInput.addEventListener("input", function () {
    currentFilters.searchText = searchInput.value;
    refreshList();
});

filterSex.addEventListener("change", function () {
    currentFilters.sex = filterSex.value;
    refreshList();
});

filterBmi.addEventListener("change", function () {
    currentFilters.bmiCategory = filterBmi.value;
    refreshList();
});

filterAge.addEventListener("change", function () {
    currentFilters.ageBand = filterAge.value;
    refreshList();
});

clearFiltersButton.addEventListener("click", function () {
    clearFilters();
});

noMatchesClearButton.addEventListener("click", function () {
    clearFilters();
    searchInput.focus();
});

// start up
setUpConfirmDialog();
showWaitingMessage();
showStorageProblem(savedData.status);
refreshList();
