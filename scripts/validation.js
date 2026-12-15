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

/**
 * Runs all the checks, returns an array of problems { field, message }.
 * Empty array means the form is valid. Health info isn't checked, it's optional
 */
function validatePatient(formValues, today) {
    const checks = [
        { field: "firstName", message: validateName(formValues.firstName, "First name", 2, 20) },
        { field: "lastName", message: validateName(formValues.lastName, "Last name", 2, 30) },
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
