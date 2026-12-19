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
 * Uses the bmi rounded to 1 decimal place, the same as what's shown, so 24.96 shows as 25.0 and is Overweight
 * Uses < 25 and < 30 so something like 24.95 still gets a category
 */
function getBmiCategory(bmi) {
    const roundedBmi = Number(bmi.toFixed(1));

    if (roundedBmi < 18.5) {
        return "Underweight";
    } else if (roundedBmi < 25) {
        return "Normal";
    } else if (roundedBmi < 30) {
        return "Overweight";
    } else {
        return "Obese";
    }
}

/**
 * Works out all the stats in one loop with running totals.
 * Averages use the full bmi and only get rounded when shown, they're null if nobody of that sex so no NaN
 */
function calculateStatistics(patientList, today) {
    let femaleCount = 0;
    let maleCount = 0;
    let femaleBmiTotal = 0;
    let maleBmiTotal = 0;
    let femalesAged50Plus = 0;
    let underweightCount = 0;
    let normalCount = 0;
    let overweightCount = 0;
    let obeseCount = 0;

    for (const patient of patientList) {
        const bmi = calculateBmi(patient.heightCm, patient.weightKg);
        const category = getBmiCategory(bmi);

        // count each patient in their bmi category
        if (category === "Underweight") {
            underweightCount += 1;
        } else if (category === "Normal") {
            normalCount += 1;
        } else if (category === "Overweight") {
            overweightCount += 1;
        } else {
            obeseCount += 1;
        }

        // running totals for average bmi by sex
        if (patient.sex === "Female") {
            femaleCount += 1;
            femaleBmiTotal += bmi;

            if (calculateAge(patient.dateOfBirth, today) >= 50) {
                femalesAged50Plus += 1;
            }
        } else {
            maleCount += 1;
            maleBmiTotal += bmi;
        }
    }

    let averageBmiFemale = null;
    if (femaleCount > 0) {
        averageBmiFemale = femaleBmiTotal / femaleCount;
    }

    let averageBmiMale = null;
    if (maleCount > 0) {
        averageBmiMale = maleBmiTotal / maleCount;
    }

    return {
        totalPatients: patientList.length,
        femaleCount: femaleCount,
        maleCount: maleCount,
        averageBmiFemale: averageBmiFemale,
        averageBmiMale: averageBmiMale,
        femalesAged50Plus: femalesAged50Plus,
        underweightCount: underweightCount,
        normalCount: normalCount,
        overweightCount: overweightCount,
        obeseCount: obeseCount
    };
}
