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

// columns you can sort by, one object each
// so one loop can set up all the sort buttons
const sortColumns = [
    { key: "patientId", label: "ID", heading: document.getElementById("idHeading"), button: document.getElementById("sortById") },
    { key: "name", label: "name", heading: document.getElementById("nameHeading"), button: document.getElementById("sortByName") },
    { key: "age", label: "age", heading: document.getElementById("ageHeading"), button: document.getElementById("sortByAge") },
    { key: "bmi", label: "BMI", heading: document.getElementById("bmiHeading"), button: document.getElementById("sortByBmi") }
];


// state
const savedData = loadPatientsFromLocalStorage();
let patients = savedData.patients;
let nextPatientNumber = savedData.nextPatientNumber;

// how the list is sorted and filtered at the moment (this page only, not saved)
let currentSort = { key: "patientId", direction: "ascending" };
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

/**
 * Compares two bits of text ignoring capitals.
 * Negative if the first comes first, positive if the second does, 0 if they're the same
 */
function compareText(first, second) {
    const a = first.toLowerCase();
    const b = second.toLowerCase();

    if (a < b) {
        return -1;
    } else if (a > b) {
        return 1;
    }
    return 0;
}

/**
 * Returns a sorted copy so the original order isn't changed.
 * sort() compares two patients at a time, negative means a goes first and positive means b does
 */
function sortPatients(patientList, sortKey, direction, today) {
    const sortedList = patientList.slice();

    sortedList.sort(function (a, b) {
        let result = 0;

        if (sortKey === "name") {
            result = compareText(a.lastName, b.lastName);
            if (result === 0) {
                result = compareText(a.firstName, b.firstName);
            }
        } else if (sortKey === "age") {
            result = calculateAge(a.dateOfBirth, today) - calculateAge(b.dateOfBirth, today);
        } else if (sortKey === "bmi") {
            result = calculateBmi(a.heightCm, a.weightKg) - calculateBmi(b.heightCm, b.weightKg);
        } else {
            result = compareText(a.patientId, b.patientId);
        }

        if (direction === "descending") {
            result = -result;
        }
        return result;
    });

    return sortedList;
}

/** search, then filter, then sort, gives the patients to show */
function getVisiblePatients(today) {
    const matchingPatients = [];

    for (const patient of patients) {
        if (matchesSearch(patient, currentFilters.searchText) && matchesFilters(patient, currentFilters, today)) {
            matchingPatients.push(patient);
        }
    }

    return sortPatients(matchingPatients, currentSort.key, currentSort.direction, today);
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

/** shows which column it's sorted by, arrow on the button, aria-sort on the heading and the caption */
function updateSortIndicators() {
    for (const column of sortColumns) {
        const arrow = column.button.querySelector(".sort-arrow");

        if (column.key === currentSort.key) {
            column.heading.setAttribute("aria-sort", currentSort.direction);
            column.button.className = "sort-button sort-active";
            if (currentSort.direction === "ascending") {
                arrow.textContent = "↑";
            } else {
                arrow.textContent = "↓";
            }
            tableCaption.textContent = `Patients, sorted by ${column.label} (${currentSort.direction})`;
        } else {
            column.heading.setAttribute("aria-sort", "none");
            column.button.className = "sort-button";
            arrow.textContent = "↕";
        }
    }
}

/** sorts by a new column or flips the order if it's the same column again */
function changeSort(sortKey) {
    if (currentSort.key === sortKey) {
        if (currentSort.direction === "ascending") {
            currentSort.direction = "descending";
        } else {
            currentSort.direction = "ascending";
        }
    } else {
        currentSort = { key: sortKey, direction: "ascending" };
    }
    refreshList();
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
    updateSortIndicators();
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

for (const column of sortColumns) {
    column.button.addEventListener("click", function () {
        changeSort(column.key);
    });
}

// start up
setUpConfirmDialog();
showWaitingMessage();
showStorageProblem(savedData.status);
refreshList();
