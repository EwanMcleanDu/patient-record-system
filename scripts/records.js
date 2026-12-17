/* records - making, finding and changing patients */

/** takes the spaces out of a mobile number with a loop */
function cleanMobileNumber(mobile) {
    let digits = "";
    for (const character of mobile) {
        if (character !== " ") {
            digits += character;
        }
    }
    return digits;
}

/** builds a patient object from the form values, the id comes from the counter */
function createPatient(formValues, patientNumber, now) {
    const timestamp = now.toISOString();

    const newPatient = {
        patientId: createPatientId(patientNumber),
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        dateOfBirth: formValues.dateOfBirth,
        heightCm: Number(formValues.height),
        weightKg: Number(formValues.weight),
        sex: formValues.sex,
        mobile: cleanMobileNumber(formValues.mobile),
        email: formValues.email,
        healthInfo: formValues.healthInfo,
        createdAt: timestamp,
        updatedAt: timestamp
    };

    return newPatient;
}

/** returns a new array with the patient on the end, slice() copies it first */
function addPatientToList(patientList, newPatient) {
    const updatedList = patientList.slice();
    updatedList.push(newPatient);
    return updatedList;
}

/**
 * Returns a new array with the patient swapped for a new object with the edited details.
 * id and createdAt stay the same, updatedAt is now. New object because slice() only copies the array,
 * so changing the old one would change the page before it's saved
 */
function updatePatientInList(patientList, patientId, formValues, now) {
    const index = findPatientIndexById(patientList, patientId);
    const updatedList = patientList.slice();

    if (index === -1) {
        return updatedList;
    }

    const originalPatient = patientList[index];

    const updatedPatient = {
        patientId: originalPatient.patientId,
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        dateOfBirth: formValues.dateOfBirth,
        heightCm: Number(formValues.height),
        weightKg: Number(formValues.weight),
        sex: formValues.sex,
        mobile: cleanMobileNumber(formValues.mobile),
        email: formValues.email,
        healthInfo: formValues.healthInfo,
        createdAt: originalPatient.createdAt,
        updatedAt: now.toISOString()
    };

    updatedList[index] = updatedPatient;
    return updatedList;
}

/**
 * Returns a new array without the patient with this id.
 * slice() copies it then splice() takes one out
 */
function removePatientFromList(patientList, patientId) {
    const index = findPatientIndexById(patientList, patientId);
    const updatedList = patientList.slice();

    if (index !== -1) {
        updatedList.splice(index, 1);
    }

    return updatedList;
}

/** finds a patient with the same first name, last name and dob (ignoring capitals), or null */
function findPatientByNameAndBirthDate(patientList, firstName, lastName, dateOfBirth) {
    for (const patient of patientList) {
        const sameFirstName = patient.firstName.toLowerCase() === firstName.toLowerCase();
        const sameLastName = patient.lastName.toLowerCase() === lastName.toLowerCase();
        const sameBirthDate = patient.dateOfBirth === dateOfBirth;

        if (sameFirstName && sameLastName && sameBirthDate) {
            return patient;
        }
    }
    return null;
}

/**
 * Adds the sample patients to a new copy of the list, skipping any already there (same name and dob).
 * Returns the new list, the counter and how many were added and skipped
 */
function addSamplePatients(patientList, samples, nextPatientNumber, now) {
    const updatedList = patientList.slice();
    let patientNumber = nextPatientNumber;
    let addedCount = 0;
    let skippedCount = 0;

    for (const sample of samples) {
        const existingPatient = findPatientByNameAndBirthDate(updatedList, sample.firstName, sample.lastName, sample.dateOfBirth);

        if (existingPatient === null) {
            updatedList.push(createPatient(sample, patientNumber, now));
            patientNumber += 1;
            addedCount += 1;
        } else {
            skippedCount += 1;
        }
    }

    return {
        patients: updatedList,
        nextPatientNumber: patientNumber,
        addedCount: addedCount,
        skippedCount: skippedCount
    };
}

/**
 * Finds where a patient is in the list by id, -1 if they're not there.
 * Stops at the first match
 */
function findPatientIndexById(patientList, patientId) {
    let foundIndex = -1;

    for (let i = 0; i < patientList.length; i++) {
        if (patientList[i].patientId === patientId) {
            foundIndex = i;
            break;
        }
    }

    return foundIndex;
}

/** finds a patient by id, returns the patient or null */
function findPatientById(patientList, patientId) {
    const index = findPatientIndexById(patientList, patientId);

    if (index === -1) {
        return null;
    }
    return patientList[index];
}
