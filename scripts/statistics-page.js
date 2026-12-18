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

/**
 * Builds one row of the bmi breakdown: label, bar and count.
 * Bar width is set with .style, count is shown as text too so colour isn't the only clue
 */
function createCategoryRow(category, count, total) {
    const percent = Math.round((count / total) * 100);

    const row = document.createElement("li");
    row.className = "category-row";

    const label = document.createElement("span");
    label.className = "category-label";
    label.textContent = category.label;
    row.appendChild(label);

    const track = document.createElement("span");
    track.className = "category-track";
    const bar = document.createElement("span");
    bar.className = `category-bar ${category.barClass}`;
    bar.style.width = `${percent}%`;
    track.appendChild(bar);
    row.appendChild(track);

    const countText = document.createElement("span");
    countText.className = "category-count";
    countText.textContent = `${count} (${percent}%)`;
    row.appendChild(countText);

    return row;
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

    // one object per category so one loop builds every row
    const categories = [
        { label: "Underweight", count: stats.underweightCount, barClass: "bar-underweight" },
        { label: "Normal", count: stats.normalCount, barClass: "bar-normal" },
        { label: "Overweight", count: stats.overweightCount, barClass: "bar-overweight" },
        { label: "Obese", count: stats.obeseCount, barClass: "bar-obese" }
    ];

    categoryList.innerHTML = "";
    for (const category of categories) {
        categoryList.appendChild(createCategoryRow(category, category.count, stats.totalPatients));
    }

    statsEmpty.hidden = true;
    statsContent.hidden = false;
}

// start up
updateHeaderCount(patients.length);
showStorageProblem(savedData.status);
displayStatistics(calculateStatistics(patients, new Date()));
