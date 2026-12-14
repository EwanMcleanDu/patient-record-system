/* calculations - age, bmi and stats, nothing to do with the page */

/** turns 5 into "P0005", the while loop adds zeros till it's 4 digits */
function createPatientId(number) {
    let digits = String(number);

    while (digits.length < 4) {
        digits = `0${digits}`;
    }

    return `P${digits}`;
}

