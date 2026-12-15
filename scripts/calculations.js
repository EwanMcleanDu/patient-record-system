/* calculations - age, bmi and stats, nothing to do with the page */

/** turns 5 into "P0005", the while loop adds zeros till it's 4 digits */
function createPatientId(number) {
    let digits = String(number);

    while (digits.length < 4) {
        digits = `0${digits}`;
    }

    return `P${digits}`;
}

/**
 * Age in whole years from a date of birth like "1968-04-12".
 * today is passed in so I can try a fixed date, a future dob gives a negative age
 */
function calculateAge(dateOfBirth, today) {
    const parts = dateOfBirth.split("-");
    const birthYear = Number(parts[0]);
    const birthMonth = Number(parts[1]);
    const birthDay = Number(parts[2]);

    const thisMonth = today.getMonth() + 1;   // getMonth() starts at 0
    const thisDay = today.getDate();

    let age = today.getFullYear() - birthYear;

    // not had their birthday yet this year so take one off
    if (thisMonth < birthMonth || (thisMonth === birthMonth && thisDay < birthDay)) {
        age -= 1;
    }

    return age;
}

