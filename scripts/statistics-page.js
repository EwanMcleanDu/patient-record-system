/* statistics-page - stats for all the stored patients, not just a filtered list */

// elements on this page
const statsIntro = document.getElementById("statsIntro");
const statsEmpty = document.getElementById("statsEmpty");
const statsContent = document.getElementById("statsContent");
const categoryList = document.getElementById("categoryList");

// state, loaded from storage
const savedData = loadPatientsFromLocalStorage();
let patients = savedData.patients;

/** puts text in the element with this id */
function setText(elementId, text) {
    document.getElementById(elementId).textContent = text;
}

/** shows an average bmi, or a message if there's nobody of that sex so it never shows NaN */
function showAverage(valueId, noteId, average, count, sexWord) {
    if (average === null) {
        setText(valueId, "None yet");
        setText(noteId, `No ${sexWord} patients yet`);
    } else {
        setText(valueId, formatBmi(average));
        if (count === 1) {
            setText(noteId, `from 1 ${sexWord} patient`);
        } else {
            setText(noteId, `from ${count} ${sexWord} patients`);
        }
    }
}

/** fills the page with the stats, or the empty message if there are no patients */
function displayStatistics(stats) {
    if (stats.totalPatients === 0) {
        statsIntro.textContent = "There are no stored patients yet.";
        statsEmpty.hidden = false;
        statsContent.hidden = true;
        return;
    }

    if (stats.totalPatients === 1) {
        statsIntro.textContent = "Based on the 1 stored patient.";
    } else {
        statsIntro.textContent = `Based on all ${stats.totalPatients} stored patients.`;
    }

    setText("statTotal", stats.totalPatients);
    setText("statSexSplit", `${stats.femaleCount} female, ${stats.maleCount} male`);
    showAverage("statAverageFemale", "statAverageFemaleNote", stats.averageBmiFemale, stats.femaleCount, "female");
    showAverage("statAverageMale", "statAverageMaleNote", stats.averageBmiMale, stats.maleCount, "male");
    setText("statFemales50", stats.femalesAged50Plus);
    if (stats.femaleCount === 1) {
        setText("statFemales50Note", "of 1 female patient");
    } else {
        setText("statFemales50Note", `of ${stats.femaleCount} female patients`);
    }


    statsEmpty.hidden = true;
    statsContent.hidden = false;
}

// start up
updateHeaderCount(patients.length);
showStorageProblem(savedData.status);
displayStatistics(calculateStatistics(patients, new Date()));
