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

/** puts an age in one of the age bands for the filter */
function getAgeBand(age) {
    if (age <= 17) {
        return "0-17";
    } else if (age <= 49) {
        return "18-49";
    } else if (age <= 64) {
        return "50-64";
    } else {
        return "65+";
    }
}

/**
 * bmi = weight in kg divided by height in metres squared.
 * not rounded here, only when it's shown (formatBmi in display.js)
 */
function calculateBmi(heightCm, weightKg) {
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
}

/**
 * Gets the bmi category from the brief, checked in order.
 * Uses < 25 and < 30 so something like 24.95 still gets a category
 */
function getBmiCategory(bmi) {
    if (bmi < 18.5) {
        return "Underweight";
    } else if (bmi < 25) {
        return "Normal";
    } else if (bmi < 30) {
        return "Overweight";
    } else {
        return "Obese";
    }
}

