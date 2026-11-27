
/* ==========================================
   MY STUDENT HUB - COMPLETE JAVASCRIPT
   ========================================== */

// ---------- STORAGE ----------

function getData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Could not save data:", error);
        alert("Storage is full or unavailable. Try a smaller photo.");
        return false;
    }
}

// ---------- DEFAULT DATA ----------

let profile = getData("studentProfile", {
    name: "Student",
    course: "MCA",
    college: "My College",
    year: "1st Year",
    image: ""
});

let tasks = getData("studentTasks", []);
let notes = getData("studentNotes", []);
let planner = getData("studentPlanner", []);
let calendarEvents = getData("studentCalendar", {});
let reminders = getData("studentReminders", []);
let studyGoal = getData("studyGoal", 0);
let studyMinutes = getData("studyMinutes", {});
let activityDays = getData("activityDays", []);
let selectedDate = new Date();
let calendarDate = new Date();
let statisticsDate = new Date();

let timerSeconds = 25 * 60;
let timerInterval = null;

// ---------- HELPER FUNCTIONS ----------

function todayKey() {
    return new Date().toLocaleDateString("en-CA");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

function markActivity() {
    const today = todayKey();

    if (!activityDays.includes(today)) {
        activityDays.push(today);
        saveData("activityDays", activityDays);
    }
}

function getCompletedTasks() {
    return tasks.filter(task => task.completed).length;
}

function getTodayStudyMinutes() {
    return studyMinutes[todayKey()] || 0;
}

// ---------- DATE DISPLAY ----------

function loadDate() {
    const dateElement = document.getElementById("heroDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );
    }
}

// ---------- PROFILE ----------

function loadProfile() {
    document.getElementById("profileName").textContent =
        profile.name || "Student";

    document.getElementById("profileCourse").textContent =
        profile.course || "MCA";

    document.getElementById("profileCollege").textContent =
        profile.college || "My College";

    document.getElementById("profileYear").textContent =
        profile.year || "1st Year";

    const image = document.getElementById("profileImage");

    image.src = profile.image ||
        "data:image/svg+xml," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">' +
            '<rect width="100%" height="100%" fill="#e1bee7"/>' +
            '<text x="50%" y="55%" text-anchor="middle" font-size="90">👤</text>' +
            '</svg>'
        );
}

function openProfileModal() {
    document.getElementById("profileNameInput").value =
        profile.name || "";

    document.getElementById("profileCourseInput").value =
        profile.course || "";

    document.getElementById("profileCollegeInput").value =
        profile.college || "";

    document.getElementById("profileYearInput").value =
        profile.year || "";

    document.getElementById("profileImageInput").value = "";

    document.getElementById("profileModal").style.display = "flex";
}

function closeProfileModal() {
    document.getElementById("profileModal").style.display = "none";
}

function saveProfile() {
    const name = document.getElementById("profileNameInput").value.trim();
    const course = document.getElementById("profileCourseInput").value.trim();
    const college = document.getElementById("profileCollegeInput").value.trim();
    const year = document.getElementById("profileYearInput").value.trim();

    const file = document.getElementById("profileImageInput").files[0];

    function finishSave(imageData) {
        const oldProfile = { ...profile };

        profile = {
            name: name || "Student",
            course: course || "MCA",
            college: college || "My College",
            year: year || "1st Year",
            image: imageData || oldProfile.image || ""
        };

        if (saveData("studentProfile", profile)) {
            loadProfile();
            closeProfileModal();
            alert("Profile saved successfully!");
        } else {
            profile = oldProfile;
        }
    }

    if (!file) {
        finishSave("");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        const image = new Image();

        image.onload = function () {
            const canvas = document.createElement("canvas");
            const maxSize = 500;

            let width = image.width;
            let height = image.height;

            if (width > height && width > maxSize) {
                height *= maxSize / width;
                width = maxSize;
            } else if (height > maxSize) {
                width *= maxSize / height;
                height = maxSize;
            }

            canvas.width = width;
            canvas.height = height;

            canvas.getContext("2d").drawImage(
                image, 0, 0, width, height
            );

            finishSave(canvas.toDataURL("image/jpeg", 0.75));
        };

        image.onerror = function () {
            alert("Could not process this image.");
        };

        image.src = event.target.result;
    };

    reader.onerror = function () {
        alert("Could not read the selected photo.");
    };

    reader.readAsDataURL(file);
}

// ---------- DASHBOARD COUNTS ----------

function updateDashboard() {
    const completed = getCompletedTasks();

    document.getElementById("subjectCount").textContent = 3;
    document.getElementById("taskCount").textContent = tasks.length;
    document.getElementById("noteCount").textContent = notes.length;

    document.getElementById("quickSubjects").textContent = 3;
    document.getElementById("quickTasks").textContent = tasks.length;
    document.getElementById("quickNotes").textContent = notes.length;

    document.getElementById("analyticsCompletedTasks").textContent = completed;
    document.getElementById("analyticsPlans").textContent = planner.length;
    document.getElementById("analyticsNotes").textContent = notes.length;
}

// ---------- DAILY GOAL AND PROGRESS ----------

function saveStudyGoal() {
    const value = Number(
        document.getElementById("studyGoalInput").value
    );

    if (!Number.isFinite(value) || value <= 0) {
        alert("Please enter a valid study goal.");
        return;
    }

    studyGoal = value;

    if (saveData("studyGoal", studyGoal)) {
        markActivity();
        updateGoal();
        updateAchievements();
        updateStatistics();
        alert("Study goal saved!");
    }
}

function updateGoal() {
    document.getElementById("studyGoalInput").value =
        studyGoal || "";

    document.getElementById("studyGoalText").textContent =
        studyGoal
            ? `Your daily goal: ${studyGoal} minutes. Studied today: ${getTodayStudyMinutes()} minutes.`
            : "No study goal set.";

    const progress = studyGoal
        ? Math.min(
            100,
            Math.round(getTodayStudyMinutes() / studyGoal * 100)
        )
        : 0;

    document.getElementById("progressText").textContent =
        progress + "%";

    document.getElementById("progressFill").style.width =
        progress + "%";
}

// ---------- SUBJECTS ----------

function showSubject(subject) {
    const descriptions = {
        Java: "Java: Study variables, data types, OOP, classes, objects and exception handling.",
        Python: "Python: Study variables, loops, functions, lists and dictionaries.",
        Database: "Database: Study SQL, tables, queries, keys and normalization."
    };

    alert(descriptions[subject] || subject);
}

// ---------- TASKS ----------

function addTask() {
    const input = document.getElementById("taskInput");
    const value = input.value.trim();

    if (!value) {
        alert("Please enter a task.");
        return;
    }

    tasks.push({
        id: Date.now(),
        text: value,
        completed: false,
        date: todayKey()
    });

    if (!saveData("studentTasks", tasks)) {
        tasks.pop();
        return;
    }

    input.value = "";
    markActivity();

    renderTasks();
    updateAll();
}

function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    if (!saveData("studentTasks", tasks)) {
        task.completed = !task.completed;
        return;
    }

    markActivity();
    renderTasks();
    updateAll();
}

function deleteTask(id) {
    tasks = tasks.filter(item => item.id !== id);

    saveData("studentTasks", tasks);

    renderTasks();
    updateAll();
}

function renderTasks() {
    const list = document.getElementById("taskList");

    list.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        const left = document.createElement("div");
        left.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const span = document.createElement("span");
        span.textContent = task.text;

        if (task.completed) {
            span.classList.add("completed-task");
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        left.append(checkbox, span);
        li.append(left, deleteButton);
        list.appendChild(li);
    });
}

// ---------- NOTES ----------

function addNote() {
    const input = document.getElementById("noteInput");
    const value = input.value.trim();

    if (!value) {
        alert("Please write a note.");
        return;
    }

    notes.push({
        id: Date.now(),
        text: value,
        date: new Date().toLocaleString()
    });

    if (!saveData("studentNotes", notes)) {
        notes.pop();
        return;
    }

    input.value = "";
    markActivity();

    renderNotes();
    updateAll();
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);

    saveData("studentNotes", notes);

    renderNotes();
    updateAll();
}

function renderNotes() {
    const container = document.getElementById("notesList");

    container.innerHTML = "";

    notes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";

        const content = document.createElement("div");

        const text = document.createElement("p");
        text.className = "note-text";
        text.textContent = note.text;

        const date = document.createElement("small");
        date.textContent = note.date;

        content.append(text, date);

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.className = "delete-btn";
        button.addEventListener("click", () => deleteNote(note.id));

        card.append(content, button);
        container.appendChild(card);
    });
}

// ---------- STUDY TIMER ----------

function displayTimer() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    document.getElementById("timerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startTimer() {
    if (timerInterval) return;

    if (timerSeconds <= 0) {
        resetTimer();
    }

    timerInterval = setInterval(function () {
        timerSeconds--;

        displayTimer();

        if (timerSeconds % 60 === 0) {
            studyMinutes[todayKey()] =
                (studyMinutes[todayKey()] || 0) + 1;

            saveData("studyMinutes", studyMinutes);
            markActivity();
            updateGoal();
            updateStatistics();
        }

        if (timerSeconds <= 0) {
            stopTimer();
            alert("Study session completed! Great work!");
            timerSeconds = 25 * 60;
            displayTimer();
            updateAll();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function resetTimer() {
    stopTimer();
    timerSeconds = 25 * 60;
    displayTimer();
}

// ---------- PLANNER ----------

function addPlannerItem() {
    const day = document.getElementById("plannerDay").value;
    const subject = document.getElementById("plannerSubject").value.trim();
    const time = document.getElementById("plannerTime").value;

    if (!day || !subject || !time) {
        alert("Please fill all planner fields.");
        return;
    }

    planner.push({
        id: Date.now(),
        day,
        subject,
        time
    });

    if (!saveData("studentPlanner", planner)) {
        planner.pop();
        return;
    }

    document.getElementById("plannerSubject").value = "";
    document.getElementById("plannerTime").value = "";

    markActivity();
    renderPlanner();
    updateAll();
}

function deletePlannerItem(id) {
    planner = planner.filter(item => item.id !== id);

    saveData("studentPlanner", planner);

    renderPlanner();
    updateAll();
}

function renderPlanner() {
    const container = document.getElementById("plannerList");
    container.innerHTML = "";

    planner.forEach(item => {
        const div = document.createElement("div");
        div.className = "planner-item";

        const text = document.createElement("span");
        text.textContent =
            `${item.day} | ${item.time} | ${item.subject}`;

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.className = "delete-btn";
        button.addEventListener("click", () => deletePlannerItem(item.id));

        div.append(text, button);
        container.appendChild(div);
    });
}

// ---------- CALENDAR ----------

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    const monthTitle = document.getElementById("calendarMonth");

    grid.innerHTML = "";

    monthTitle.textContent = calendarDate.toLocaleDateString(
        "en-IN",
        { month: "long", year: "numeric" }
    );

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(day => {
        const div = document.createElement("div");
        div.className = "calendar-day-name";
        div.textContent = day;
        grid.appendChild(div);
    });

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const key = dateKey(date);

        const div = document.createElement("div");
        div.className = "calendar-day";
        div.textContent = day;

        if (key === todayKey()) {
            div.classList.add("today");
        }

        if (key === dateKey(selectedDate)) {
            div.classList.add("selected-day");
        }

        if (calendarEvents[key]?.length) {
            div.classList.add("has-event");
        }

        div.addEventListener("click", function () {
            selectedDate = date;
            renderCalendar();
            renderCalendarEvents();
        });

        grid.appendChild(div);
    }
}

function previousMonth() {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
}

function addCalendarEvent() {
    const activity =
        document.getElementById("calendarActivity").value.trim();

    const time =
        document.getElementById("calendarTime").value;

    if (!activity || !time) {
        alert("Enter an activity and time.");
        return;
    }

    const key = dateKey(selectedDate);

    if (!calendarEvents[key]) {
        calendarEvents[key] = [];
    }

    calendarEvents[key].push({
        id: Date.now(),
        activity,
        time
    });

    if (!saveData("studentCalendar", calendarEvents)) {
        calendarEvents[key].pop();
        return;
    }

    document.getElementById("calendarActivity").value = "";
    document.getElementById("calendarTime").value = "";

    markActivity();

    renderCalendar();
    renderCalendarEvents();
    updateAll();
}

function deleteCalendarEvent(id) {
    const key = dateKey(selectedDate);

    calendarEvents[key] =
        (calendarEvents[key] || []).filter(event => event.id !== id);

    saveData("studentCalendar", calendarEvents);

    renderCalendar();
    renderCalendarEvents();
    updateAll();
}

function renderCalendarEvents() {
    const title = document.getElementById("selectedDateTitle");
    const container = document.getElementById("calendarEvents");

    title.textContent = "Events for " +
        selectedDate.toLocaleDateString("en-IN");

    container.innerHTML = "";

    const events = calendarEvents[dateKey(selectedDate)] || [];

    events.forEach(event => {
        const div = document.createElement("div");
        div.className = "calendar-event-item";

        const text = document.createElement("span");
        text.textContent = `${event.time} - ${event.activity}`;

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.className = "delete-btn";
        button.addEventListener("click", () =>
            deleteCalendarEvent(event.id)
        );

        div.append(text, button);
        container.appendChild(div);
    });

    if (!events.length) {
        container.textContent = "No events for this date.";
    }
}

// ---------- REMINDERS ----------

function addReminder() {
    const subject =
        document.getElementById("reminderSubject").value.trim();

    const time =
        document.getElementById("reminderTime").value;

    if (!subject || !time) {
        alert("Please enter a reminder and time.");
        return;
    }

    reminders.push({
        id: Date.now(),
        subject,
        time
    });

    if (!saveData("studentReminders", reminders)) {
        reminders.pop();
        return;
    }

    document.getElementById("reminderSubject").value = "";
    document.getElementById("reminderTime").value = "";

    markActivity();
    renderReminders();
    updateAll();
}

function deleteReminder(id) {
    reminders = reminders.filter(item => item.id !== id);

    saveData("studentReminders", reminders);

    renderReminders();
    updateAll();
}

function renderReminders() {
    const container = document.getElementById("reminderList");
    container.innerHTML = "";

    reminders.forEach(item => {
        const div = document.createElement("div");
        div.className = "reminder-item";

        const text = document.createElement("span");
        text.textContent = `${item.time} - ${item.subject}`;

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.className = "delete-btn";
        button.addEventListener("click", () => deleteReminder(item.id));

        div.append(text, button);
        container.appendChild(div);
    });
}

// ---------- ANALYTICS ----------

function updateAnalytics() {
    const message = document.getElementById("analyticsMessage");

    if (getCompletedTasks() >= 20) {
        message.textContent = "Amazing! You are a Study Champion! 🏆";
    } else if (getCompletedTasks() >= 5) {
        message.textContent = "Great work! Keep completing your tasks! 🌟";
    } else {
        message.textContent = "Keep going! Every small step matters. 💜";
    }

    document.getElementById("analyticsBadges").textContent =
        document.querySelectorAll(".badge.unlocked").length;
}

// ---------- STATISTICS ----------

function previousStatisticsMonth() {
    statisticsDate.setMonth(statisticsDate.getMonth() - 1);
    updateStatistics();
}

function nextStatisticsMonth() {
    statisticsDate.setMonth(statisticsDate.getMonth() + 1);
    updateStatistics();
}

function updateStatistics() {
    const year = statisticsDate.getFullYear();
    const month = statisticsDate.getMonth();

    document.getElementById("statisticsMonth").textContent =
        statisticsDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    const prefix =
        `${year}-${String(month + 1).padStart(2, "0")}`;

    const monthDays = activityDays.filter(day =>
        day.startsWith(prefix)
    );

    const monthTasks = tasks.filter(task =>
        task.date && task.date.startsWith(prefix)
    );

    const monthNotes = notes.filter(note => {
        const date = new Date(note.date);
        return date.getFullYear() === year &&
            date.getMonth() === month;
    });

    const monthEvents = Object.entries(calendarEvents)
        .filter(([key]) => key.startsWith(prefix))
        .reduce((total, [, events]) => total + events.length, 0);

    const monthPlans = planner.length;

    const activities =
        monthTasks.length + monthNotes.length +
        monthEvents + monthPlans;

    document.getElementById("statisticsActivities").textContent =
        activities;

    document.getElementById("statisticsDays").textContent =
        monthDays.length;

    document.getElementById("statisticsTasks").textContent =
        monthTasks.length;

    document.getElementById("statisticsNotes").textContent =
        monthNotes.length;

    const progress = monthTasks.length
        ? Math.round(
            monthTasks.filter(task => task.completed).length /
            monthTasks.length * 100
        )
        : 0;

    document.getElementById("statisticsProgress").textContent =
        progress + "%";

    const sortedDays = [...activityDays].sort().reverse();
    let streak = 0;
    let checkDate = new Date();

    if (!activityDays.includes(todayKey())) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    while (activityDays.includes(dateKey(checkDate))) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    document.getElementById("statisticsStreak").textContent =
        streak + " days";

    renderMonthlyChart(year, month);
}

function renderMonthlyChart(year, month) {
    const container = document.getElementById("monthlyChart");
    container.innerHTML = "";

    const days = new Date(year, month + 1, 0).getDate();

    const dailyCounts = Array(days).fill(0);

    activityDays.forEach(key => {
        const date = new Date(key + "T12:00:00");

        if (date.getFullYear() === year &&
            date.getMonth() === month) {
            dailyCounts[date.getDate() - 1]++;
        }
    });

    const max = Math.max(...dailyCounts, 1);

    dailyCounts.forEach((count, index) => {
        const column = document.createElement("div");
        column.className = "chart-column";

        column.style.flex = "1";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        bar.style.height =
            Math.max(3, count / max * 160) + "px";

        bar.title = `Day ${index + 1}: ${count} activities`;

        const label = document.createElement("span");
        label.className = "chart-label";
        label.textContent = index + 1;

        const wrapper = document.createElement("div");
        wrapper.style.display = "flex";
        wrapper.style.flexDirection = "column";
        wrapper.style.alignItems = "center";

        wrapper.append(bar, label);
        column.appendChild(wrapper);
        container.appendChild(column);
    });
}

// ---------- ACHIEVEMENTS ----------

function unlockBadge(id, condition) {
    const badge = document.getElementById(id);

    if (condition) {
        badge.classList.remove("locked");
        badge.classList.add("unlocked");
    } else {
        badge.classList.remove("unlocked");
        badge.classList.add("locked");
    }
}

function updateAchievements() {
    unlockBadge("badgeFirstStep", tasks.length >= 1);

    unlockBadge("badgeTaskMaster", getCompletedTasks() >= 5);

    unlockBadge("badgeNoteTaker", notes.length >= 1);

    unlockBadge("badgeGoalSetter", studyGoal > 0);

    unlockBadge("badgePerfectStudent", getCompletedTasks() >= 10);

    unlockBadge("badgeStudyChampion", getCompletedTasks() >= 20);

    updateAnalytics();
}

// ---------- DARK MODE ----------

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    const enabled =
        document.body.classList.contains("dark-mode");

    saveData("studentDarkMode", enabled);

    document.querySelector(".dark-btn").textContent =
        enabled ? "☀️ Light" : "🌙 Dark";
}

function loadDarkMode() {
    const enabled = getData("studentDarkMode", false);

    if (enabled) {
        document.body.classList.add("dark-mode");
        document.querySelector(".dark-btn").textContent = "☀️ Light";
    }
}

// ---------- UPDATE EVERYTHING ----------

function updateAll() {
    updateDashboard();
    updateGoal();
    updateAchievements();
    updateAnalytics();
    updateStatistics();
}

// ---------- INITIALIZE WEBSITE ----------

function initializeHub() {
    loadDate();
    loadProfile();
    loadDarkMode();

    renderTasks();
    renderNotes();
    renderPlanner();
    renderCalendar();
    renderCalendarEvents();
    renderReminders();

    displayTimer();
    updateAll();
}

initializeHub();
