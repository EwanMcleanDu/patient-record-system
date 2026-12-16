/* storage - saving and loading patients with local storage */

// one key holds the patients and the id counter
// so they always get saved together
const storageKey = "patientRecordSystem";

// backup copies go under a new key starting with this plus the date and time
// so an older backup never gets overwritten
const backupKeyStart = "patientRecordSystemBackup-";

// sessionStorage key for the message to show on the next page
const messageKey = "statusMessage";

// true if saved data couldn't be read or backed up
// while it's true nothing gets saved so the broken data isn't overwritten
let savingPaused = false;

/**
 * Keeps a copy of saved data that couldn't be read.
 * True if it's kept safe (or an identical copy is already there), false if it couldn't be written
 */
function keepBackup(rawText) {
    // already an identical backup? loop through the local storage keys
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const isBackupKey = key.slice(0, backupKeyStart.length) === backupKeyStart;

        if (isBackupKey && localStorage.getItem(key) === rawText) {
            return true;
        }
    }

    // if not, write a new backup under its own key
    const backupKey = `${backupKeyStart}${new Date().toISOString()}`;
    try {
        localStorage.setItem(backupKey, rawText);
        return true;
    } catch (error) {
        return false;
    }
}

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

    // data can't be used so keep it safe first
    const backedUp = keepBackup(storedText);

    if (backedUp) {
        return { status: "unreadable-backed-up", nextPatientNumber: 1, patients: [] };
    }

    savingPaused = true;
    return { status: "unreadable-not-backed-up", nextPatientNumber: 1, patients: [] };
}

/** saves the patients and counter in one setItem, true if it worked and false if not */
function savePatientsToLocalStorage(patientList, nextPatientNumber) {
    if (savingPaused) {
        return false;
    }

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

/** keeps a message in sessionStorage so the next page can show it */
function saveStatusMessage(text, type) {
    const message = { text: text, type: type };

    try {
        sessionStorage.setItem(messageKey, JSON.stringify(message));
    } catch (error) {
        // nothing else to do, it already saved
    }
}

/** gets the waiting message and removes it so it only shows once */
function takeStatusMessage() {
    try {
        const storedText = sessionStorage.getItem(messageKey);

        if (storedText === null) {
            return null;
        }

        sessionStorage.removeItem(messageKey);
        return JSON.parse(storedText);
    } catch (error) {
        return null;
    }
}
