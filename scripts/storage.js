/* storage - saving and loading patients with local storage */

// one key holds the patients and the id counter
// so they always get saved together
const storageKey = "patientRecordSystem";

/**
 * Loads the patients and id counter from local storage.
 * Returns { status, nextPatientNumber, patients }, status says what happened.
 */
function loadPatientsFromLocalStorage() {
    let storedText = null;

    // some browsers block storage (private mode for example)
    try {
        storedText = localStorage.getItem(storageKey);
    } catch (error) {
        return { status: "unavailable", nextPatientNumber: 1, patients: [] };
    }

    if (storedText === null) {
        return { status: "empty", nextPatientNumber: 1, patients: [] };
    }

    // JSON.parse throws if the text is broken, try...catch stops it crashing the page
    let savedData = null;
    try {
        savedData = JSON.parse(storedText);
    } catch (error) {
        savedData = null;
    }

    const validData = savedData !== null &&
                      Array.isArray(savedData.patients) &&
                      Number.isInteger(savedData.nextPatientNumber);

    if (validData) {
        return {
            status: "ok",
            nextPatientNumber: savedData.nextPatientNumber,
            patients: savedData.patients
        };
    }

    return { status: "empty", nextPatientNumber: 1, patients: [] };
}

/** saves the patients and counter in one setItem, true if it worked and false if not */
function savePatientsToLocalStorage(patientList, nextPatientNumber) {

    const dataToSave = {
        nextPatientNumber: nextPatientNumber,
        patients: patientList
    };

    try {
        localStorage.setItem(storageKey, JSON.stringify(dataToSave));
        return true;
    } catch (error) {
        return false;
    }
}

