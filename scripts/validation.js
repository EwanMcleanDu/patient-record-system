/* validation - checks form values against the brief */

/** true if the character is a letter, accents included (ë, á) */
function isLetter(character) {
    return character.toLowerCase() !== character.toUpperCase();
}

/** first or last name, required, right length, only letters, spaces, hyphens and apostrophes */
function validateName(value, fieldLabel, minLength, maxLength) {
    const name = value.trim();
    const validLength = name.length >= minLength && name.length <= maxLength;

    if (name === "") {
        return `Enter a ${fieldLabel.toLowerCase()}.`;
    }

    if (!validLength) {
        return `${fieldLabel} must be ${minLength} to ${maxLength} characters.`;
    }

    // check each character in a loop
    for (const character of name) {
        const validSymbol = character === " " || character === "-" ||
                            character === "'" || character === "’";
        if (!isLetter(character) && !validSymbol) {
            return `${fieldLabel} can only contain letters, spaces, hyphens and apostrophes.`;
        }
    }

    const validStartAndEnd = isLetter(name[0]) && isLetter(name[name.length - 1]);
    if (!validStartAndEnd) {
        return `${fieldLabel} must start and end with a letter.`;
    }

    return "";
}

/** date of birth, required, a real date, not in the future, age 0 to 120 */
function validateDateOfBirth(value, today) {
    if (value === "") {
        return "Enter a date of birth.";
    }

    const parts = value.split("-");
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    // build the date then check js didn't roll it over
    // eg 30 feb would quietly become 2 march
    const date = new Date(year, month - 1, day);
    const validDate = parts.length === 3 &&
                      date.getFullYear() === year &&
                      date.getMonth() === month - 1 &&
                      date.getDate() === day;

    if (!validDate) {
        return "Enter a real date of birth.";
    }

    const age = calculateAge(value, today);

    if (age < 0) {
        return "Date of birth can't be in the future.";
    }

    if (age > 120) {
        return "Date of birth must give an age of 120 or under.";
    }

    return "";
}

/** height or weight, required, a number and inside the range, decimals are fine */
function validateMeasurement(value, fieldLabel, min, max, unit) {
    const number = Number(value);
    const validNumber = !Number.isNaN(number);
    const validRange = number >= min && number <= max;

    if (value === "") {
        return `Enter a ${fieldLabel.toLowerCase()}.`;
    }

    if (!validNumber) {
        return `${fieldLabel} must be a number in ${unit}.`;
    }

    if (!validRange) {
        return `${fieldLabel} must be between ${min} and ${max} ${unit}.`;
    }

    return "";
}

/** sex, has to be one of the two options in the brief */
function validateSex(value) {
    const validSex = value === "Female" || value === "Male";

    if (!validSex) {
        return "Select female or male.";
    }
    return "";
}

/** mobile, spaces removed first then exactly 11 digits starting 07 */
function validateMobile(value) {
    const digits = cleanMobileNumber(value);
    const validLength = digits.length === 11;
    const validStart = digits.slice(0, 2) === "07";

    if (digits === "") {
        return "Enter a mobile number.";
    }

    // every character has to be 0 to 9
    for (const character of digits) {
        if (character < "0" || character > "9") {
            return "Mobile number can only contain digits and spaces.";
        }
    }

    if (!validLength) {
        return `Mobile must be 11 digits starting 07. This one has ${digits.length}.`;
    }

    if (!validStart) {
        return "Mobile must start with 07.";
    }

    return "";
}

/** email, something @ something . something, no spaces. only regex in the app */
function validateEmail(value) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const validEmail = emailPattern.test(value);

    if (value === "") {
        return "Enter an email address.";
    }

    if (!validEmail) {
        return "Enter an email address like name@example.com.";
    }

    return "";
}

/**
 * Runs all the checks, returns an array of problems { field, message }.
 * Empty array means the form is valid. Health info isn't checked, it's optional
 */
function validatePatient(formValues, today) {
    const checks = [
        { field: "firstName", message: validateName(formValues.firstName, "First name", 2, 20) },
        { field: "lastName", message: validateName(formValues.lastName, "Last name", 2, 30) },
        { field: "dateOfBirth", message: validateDateOfBirth(formValues.dateOfBirth, today) },
        { field: "sex", message: validateSex(formValues.sex) },
        { field: "height", message: validateMeasurement(formValues.height, "Height", 30, 200, "cm") },
        { field: "weight", message: validateMeasurement(formValues.weight, "Weight", 1, 200, "kg") },
        { field: "mobile", message: validateMobile(formValues.mobile) },
        { field: "email", message: validateEmail(formValues.email) }
    ];

    // only keep the checks that found a problem
    const errors = [];
    for (const check of checks) {
        if (check.message !== "") {
            errors.push(check);
        }
    }
    return errors;
}
