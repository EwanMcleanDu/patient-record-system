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

