/* display - helpers for showing things on the page */

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

/** explains a problem with the saved data, status comes from loadPatientsFromLocalStorage() */
function showStorageProblem(status) {
    if (status === "unreadable-backed-up") {
        showMessage("Saved patient data couldn't be read. It's been kept as a backup, and the app has started with an empty list.", "error");
    } else if (status === "unreadable-not-backed-up") {
        showMessage("Saving is paused. Saved patient data couldn't be read or backed up, so nothing will be saved over it.", "error");
    } else if (status === "unavailable") {
        showMessage("This browser is blocking storage, so patients can't be saved here.", "error");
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

/** turns "1968-04-12" into "12 Apr 1968" */
function formatDate(isoDate) {
    const parts = isoDate.split("-");
    const year = parts[0];
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    return `${day} ${monthNames[month - 1]} ${year}`;
}

/** "07700900001" becomes "07700 900001" so it's easier to read */
function formatMobile(mobile) {
    return `${mobile.slice(0, 5)} ${mobile.slice(5)}`;
}

/** adds a 0 in front of numbers under 10 so it's 09:05 not 9:5 */
function twoDigits(number) {
    if (number < 10) {
        return `0${number}`;
    }
    return String(number);
}

/** iso date-time to "17 Nov 2026, 09:12" (uk format, local time) */
function formatDateTime(isoDateTime) {
    const date = new Date(isoDateTime);
    const hours = twoDigits(date.getHours());
    const minutes = twoDigits(date.getMinutes());
    return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}, ${hours}:${minutes}`;
}

/** rounds bmi to 1 decimal place for showing only, 26.6299 gives "26.6" */
function formatBmi(bmi) {
    return bmi.toFixed(1);
}

/** bmi category badge, has the word as well as the colour */
function createBmiBadge(category) {
    const badge = document.createElement("span");
    badge.className = `badge badge-${category.toLowerCase()}`;
    badge.textContent = category;
    return badge;
}

/** gets the id from the address, patient.html?id=P0004 gives "P0004" (null if there isn't one) */
function getPatientIdFromAddress() {
    const addressParameters = new URLSearchParams(window.location.search);
    return addressParameters.get("id");
}

// confirmation box (a <dialog>)
// shared state like unsaved, what to do if they confirm,
// which button opened the box and if they confirmed
let pendingConfirmAction = null;
let dialogOpenedFrom = null;
let dialogConfirmed = false;

/** hooks up the box's buttons, called once per page so each button only gets one listener */
function setUpConfirmDialog() {
    const dialog = document.getElementById("confirmDialog");
    const cancelButton = document.getElementById("confirmCancel");
    const confirmButton = document.getElementById("confirmOk");

    cancelButton.addEventListener("click", function () {
        dialog.close();
    });

    confirmButton.addEventListener("click", function () {
        dialogConfirmed = true;
        dialog.close();
        pendingConfirmAction();
    });

    // runs however the box closes (cancel, escape or confirm)
    // cancelled so focus goes back to the button they pressed
    // confirmed, that button might be gone so focus goes to main
    dialog.addEventListener("close", function () {
        if (dialogConfirmed) {
            document.getElementById("main").focus();
        } else {
            dialogOpenedFrom.focus();
        }
    });
}

/**
 * Opens the confirmation box. options has the title, message and confirm label, onConfirm only runs if they confirm.
 * Cancel gets focus first so Enter can't delete anything by accident
 */
function openConfirmDialog(options, onConfirm) {
    const dialog = document.getElementById("confirmDialog");

    pendingConfirmAction = onConfirm;
    dialogOpenedFrom = document.activeElement;
    dialogConfirmed = false;

    document.getElementById("confirmTitle").textContent = options.title;
    document.getElementById("confirmMessage").textContent = options.message;
    document.getElementById("confirmOk").textContent = options.confirmLabel;

    dialog.showModal();
    document.getElementById("confirmCancel").focus();
}
