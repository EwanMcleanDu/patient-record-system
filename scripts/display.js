/* display - helpers for showing things on the page */


/**
 * Shows a message in the status bar, type is "success" or "error".
 * textContent not innerHTML because the names are typed in by the user
 */
function showMessage(text, type) {
    const statusBox = document.getElementById("statusMessage");
    statusBox.textContent = text;
    statusBox.className = `status status-${type}`;
}

/** shows the message the last page left in sessionStorage, if there is one */
function showWaitingMessage() {
    const message = takeStatusMessage();

    if (message !== null) {
        showMessage(message.text, message.type);
    }
}


/** updates the patient count in the header */
function updateHeaderCount(count) {
    const headerCount = document.getElementById("headerCount");

    if (count === 0) {
        headerCount.textContent = "No patients stored";
    } else if (count === 1) {
        headerCount.textContent = "1 patient stored";
    } else {
        headerCount.textContent = `${count} patients stored`;
    }
}


/** gets the id from the address, patient.html?id=P0004 gives "P0004" (null if there isn't one) */
function getPatientIdFromAddress() {
    const addressParameters = new URLSearchParams(window.location.search);
    return addressParameters.get("id");
}

