let startTime;
let elapsedTime = 0;
let timerInterval;
let running = false;

const display = document.getElementById("display");
const startStopBtn = document.getElementById("startStop");
const lapResetBtn = document.getElementById("lapReset");
const lapsTable = document.getElementById("lapsTable");
const lapsBody = document.getElementById("lapsBody");
const tableContainer = document.getElementById("tableContainer");
const themeToggle = document.getElementById("themeToggle");

let lastLapTime = 0;

function formatTime(ms) {
    const date = new Date(ms);
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');
    const miliseconds = String(date.getUTCMilliseconds()).padStart(3, '0');
    return `${hours}:${minutes}:${seconds}.${miliseconds}`;
}

function startTimer() {
    startTime = Date.now() - elapsedTime;
    console.log(`startTime =>${startTime}`)
    timerInterval = setInterval(() => {
        elapsedTime = Date.now() - startTime;
        display.textContent = formatTime(elapsedTime);
    }, 20);
    startStopBtn.textContent = "Stop";
    startStopBtn.classList.add('stop');
    lapResetBtn.textContent = "Lap";
    lapResetBtn.classList.remove('reset');
    running = true;
}

function stopTimer() {
    clearInterval(timerInterval);
    startStopBtn.textContent = "Resume";
    startStopBtn.classList.remove('stop');

    lapResetBtn.textContent = "Reset";
    lapResetBtn.classList.add('reset');
    running = false;
}

function resetTimer() {
    clearInterval(timerInterval);
    elapsedTime = 0;
    display.textContent = "00:00:00.000";
    startStopBtn.textContent = "Start";
    startStopBtn.classList.remove('stop');


    lapResetBtn.textContent = "Lap";
    lapResetBtn.classList.remove('reset');


    running = false;
    lapsBody.innerHTML = "";
    lapsTable.style.display = "none";

    localStorage.removeItem("stopwatchLaps");

}

function lapTimer() {
    const currentLap = lapsBody.children.length + 1;
    const overallTime = elapsedTime;
    const lapTime = overallTime - lastLapTime;
    lastLapTime = overallTime;

    const row = document.createElement("tr");

    const lapCell = document.createElement("td");
    lapCell.textContent = currentLap;

    const lapTimeCell = document.createElement("td");
    lapTimeCell.textContent = formatTime(lapTime);

    const overallTimeCell = document.createElement("td");
    overallTimeCell.textContent = formatTime(overallTime);

    row.appendChild(lapCell);
    row.appendChild(lapTimeCell);
    row.appendChild(overallTimeCell);

    lapsBody.appendChild(row);

    lapsTable.style.display = "table";

    saveLapsToStorage();
}

function saveLapsToStorage() {
    const laps = [];
    lapsBody.querySelectorAll("tr").forEach(row => {
        const cells = row.querySelectorAll("td");
        laps.push({
            lap: cells[0].textContent,
            lapTime: cells[1].textContent,
            overallTime: cells[2].textContent
        });
    });
    localStorage.setItem("stopwatchLaps", JSON.stringify(laps));
}

function loadLapsFromStorage() {
    const saved = JSON.parse(localStorage.getItem("stopwatchLaps"));
    if (saved && saved.length > 0) {
        lastLapTime = 0;
        saved.forEach(lapData => {
            const row = document.createElement("tr");

            const lapCell = document.createElement("td");
            lapCell.textContent = lapData.lap;

            const lapTimeCell = document.createElement("td");
            lapTimeCell.textContent = lapData.lapTime;

            const overallTimeCell = document.createElement("td");
            overallTimeCell.textContent = lapData.overallTime;

            row.appendChild(lapCell);
            row.appendChild(lapTimeCell);
            row.appendChild(overallTimeCell);

            lapsBody.appendChild(row);
        });
        lapsTable.style.display = "table";
    } else {
        lapsTable.style.display = "none";
    }
}

// check when the window is loaded or reloaded to empty stopwatchlap storage and retrieve the saved theme
window.addEventListener("DOMContentLoaded", () => {
    localStorage.removeItem("stopwatchLaps");

    loadLapsFromStorage();
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
    }
});

//check when start/stop button is clicked to either start or stop timer
startStopBtn.addEventListener("click", () => {
    if (!running) {
        startTimer();
    } else {
        stopTimer();
    }
});

//check when lap/reset button is clicked to either add laps or reset timer
lapResetBtn.addEventListener("click", () => {
    if (!running) {
        resetTimer();
    } else {
        lapTimer();
    }
});

//check when theme button is clicked to change theme to dark or light mode
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    localStorage.setItem("theme", isLight ? "light" : "dark");
});