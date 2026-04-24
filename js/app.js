// FocusDash Core Logic - Aesthetic Version
const App = {
  state: {
    userName: localStorage.getItem("dash_name") || "User",
    theme: localStorage.getItem("dash_theme") || "dark",
    tasks: JSON.parse(localStorage.getItem("dash_tasks")) || [],
    links: JSON.parse(localStorage.getItem("dash_links")) || [
      { id: 1, title: "GitHub", url: "https://github.com/KusumaBrata-dev" },
      { id: 2, title: "QC Report System", url: "https://zyrexqc.vercel.app" },
      { id: 3, title: "WhatsApp", url: "https://wa.me/6285882215221" },
    ],
    timer: {
      minutes: 25,
      seconds: 0,
      totalSeconds: 25 * 60,
      isActive: false,
      interval: null,
      defaultMinutes: 25,
    },
    sortOrder: "desc", // New state for sorting
  },

  init() {
    this.cacheDOM();
    this.bindEvents();
    this.renderAll();
    this.startClock();
    this.initProgress();
  },

  cacheDOM() {
    this.body = document.body;
    this.themeToggle = document.getElementById("theme-toggle");
    this.timeEl = document.getElementById("current-time");
    this.dateEl = document.getElementById("current-date");
    this.greetingEl = document.getElementById("greeting-text");
    this.nameEl = document.getElementById("user-name");

    // Timer
    this.timerMinEl = document.getElementById("timer-minutes");
    this.timerSecEl = document.getElementById("timer-seconds");
    this.timerStartBtn = document.getElementById("timer-start");
    this.timerStopBtn = document.getElementById("timer-stop");
    this.timerResetBtn = document.getElementById("timer-reset");
    this.timerOpts = document.querySelectorAll(".timer-opt");
    this.progressCircle = document.getElementById("timer-progress");

    // Tasks
    this.todoForm = document.getElementById("todo-form");
    this.todoInput = document.getElementById("todo-input");
    this.todoList = document.getElementById("todo-list");
    this.taskCount = document.getElementById("task-count");
    this.sortTasksBtn = document.getElementById("sort-tasks-btn");

    // Links
    this.linksGrid = document.getElementById("links-container");
    this.addLinkBtn = document.getElementById("add-link-btn");
    this.linkModal = document.getElementById("link-modal");
    this.saveLinkBtn = document.getElementById("save-link");
    this.cancelLinkBtn = document.getElementById("cancel-link");
    this.linkTitleInput = document.getElementById("link-title");
    this.linkUrlInput = document.getElementById("link-url");
    this.toastContainer = document.getElementById("toast-container");
  },

  bindEvents() {
    this.themeToggle.addEventListener("click", () => this.toggleTheme());

    this.nameEl.addEventListener("blur", () => {
      this.state.userName = this.nameEl.innerText || "User";
      localStorage.setItem("dash_name", this.state.userName);
    });

    // Prevent enter key in contenteditable
    this.nameEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        this.nameEl.blur();
      }
    });

    this.timerStartBtn.addEventListener("click", () => this.startTimer());
    this.timerStopBtn.addEventListener("click", () => this.stopTimer());
    this.timerResetBtn.addEventListener("click", () => this.resetTimer());

    this.todoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.addTask(this.todoInput.value);
      this.todoInput.value = "";
    });

    this.timerOpts.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mins = parseInt(btn.dataset.time);
        this.setTimerDuration(mins);
        this.timerOpts.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    this.sortTasksBtn.addEventListener("click", () => this.toggleSort());

    this.addLinkBtn.addEventListener("click", () =>
      this.linkModal.classList.remove("hidden"),
    );
    this.cancelLinkBtn.addEventListener("click", () =>
      this.linkModal.classList.add("hidden"),
    );
    this.saveLinkBtn.addEventListener("click", () => this.addLink());
  },

  // --- Modules ---

  initProgress() {
    this.circumference = 2 * Math.PI * 90;
    this.progressCircle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
    this.setProgress(100);
  },

  setProgress(percent) {
    const offset = this.circumference - (percent / 100) * this.circumference;
    this.progressCircle.style.strokeDashoffset = offset;
  },

  startClock() {
    const update = () => {
      const now = new Date();
      this.timeEl.innerText = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      this.dateEl.innerText = now.toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
      });

      const hour = now.getHours();
      let greeting = "Good morning";
      if (hour >= 12 && hour < 17) greeting = "Good afternoon";
      else if (hour >= 17) greeting = "Good evening";

      if (this.greetingEl.firstChild) {
        this.greetingEl.firstChild.textContent = `${greeting}, `;
      }
    };
    update();
    setInterval(update, 1000);
  },

  startTimer() {
    if (this.state.timer.isActive) return;
    this.state.timer.isActive = true;
    this.timerStartBtn.classList.add("hidden"); // Optional: replace with pause

    this.state.timer.interval = setInterval(() => {
      if (this.state.timer.seconds === 0) {
        if (this.state.timer.minutes === 0) {
          this.stopTimer();
          this.playSuccess();
          return;
        }
        this.state.timer.minutes--;
        this.state.timer.seconds = 59;
      } else {
        this.state.timer.seconds--;
      }

      const totalLeft =
        this.state.timer.minutes * 60 + this.state.timer.seconds;
      const percentage = (totalLeft / this.state.timer.totalSeconds) * 100;
      this.setProgress(percentage);
      this.renderTimer();
    }, 1000);
  },

  stopTimer() {
    this.state.timer.isActive = false;
    clearInterval(this.state.timer.interval);
    this.timerStartBtn.classList.remove("hidden");
  },

  setTimerDuration(mins) {
    this.stopTimer();
    this.state.timer.defaultMinutes = mins;
    this.state.timer.minutes = mins;
    this.state.timer.seconds = 0;
    this.state.timer.totalSeconds = mins * 60;
    this.setProgress(100);
    this.renderTimer();
  },

  resetTimer() {
    this.stopTimer();
    const mins = this.state.timer.defaultMinutes;
    this.state.timer.minutes = mins;
    this.state.timer.seconds = 0;
    this.setProgress(100);
    this.renderTimer();
  },

  renderTimer() {
    this.timerMinEl.innerText = String(this.state.timer.minutes).padStart(
      2,
      "0",
    );
    this.timerSecEl.innerText = String(this.state.timer.seconds).padStart(
      2,
      "0",
    );
  },

  playSuccess() {
    this.showToast("Time is up! Great work staying focused.", "success");
    this.resetTimer();
  },

  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                ${type === "error" ? '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>' : '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'}
            </svg>
            <span>${message}</span>
        `;
    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-out");
      setTimeout(() => toast.remove(), 500);
    }, 3000);
  },

  // --- Data Management ---

  addTask(text) {
    if (!text.trim()) return;
    if (
      this.state.tasks.some((t) => t.text.toLowerCase() === text.toLowerCase())
    ) {
      this.showToast("This task already exists!", "error");
      return;
    }

    const task = { id: Date.now(), text: text, completed: false };
    this.state.tasks.unshift(task);
    this.save("tasks");
    this.renderTasks();
  },

  toggleSort() {
    this.state.sortOrder = this.state.sortOrder === "desc" ? "asc" : "desc";
    this.renderTasks();
  },

  toggleTask(id) {
    this.state.tasks = this.state.tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t,
    );
    this.state.tasks.sort((a, b) => a.completed - b.completed);
    this.save("tasks");
    this.renderTasks();
  },

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter((t) => t.id !== id);
    this.save("tasks");
    this.renderTasks();
  },

  addLink() {
    const title = this.linkTitleInput.value;
    const url = this.linkUrlInput.value;
    if (!title || !url) return;

    this.state.links.push({ id: Date.now(), title: title, url: url });
    this.save("links");
    this.renderLinks();
    this.linkModal.classList.add("hidden");
    this.linkTitleInput.value = "";
    this.linkUrlInput.value = "";
  },

  removeLink(id) {
    this.state.links = this.state.links.filter((l) => l.id !== id);
    this.save("links");
    this.renderLinks();
  },

  save(key) {
    localStorage.setItem(`dash_${key}`, JSON.stringify(this.state[key]));
  },

  // --- Rendering ---

  renderTasks() {
    this.todoList.innerHTML = "";
    const sortedTasks = [...this.state.tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed - b.completed;
      return this.state.sortOrder === "desc" ? b.id - a.id : a.id - b.id;
    });

    sortedTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = `todo-item ${task.completed ? "completed" : ""}`;
      li.innerHTML = `
                <input type="checkbox" ${task.completed ? "checked" : ""}>
                <span>${task.text}</span>
                <button class="delete-btn" aria-label="Delete task">&times;</button>
            `;
      li.querySelector("input").onclick = () => this.toggleTask(task.id);
      li.querySelector("span").onclick = () => this.toggleTask(task.id);
      li.querySelector(".delete-btn").onclick = () => this.deleteTask(task.id);
      this.todoList.appendChild(li);
    });
    this.taskCount.innerText = this.state.tasks.length;
  },

  renderLinks() {
    this.linksGrid.innerHTML = "";
    this.state.links.forEach((link) => {
      const a = document.createElement("a");
      a.href = link.url;
      a.target = "_blank";
      a.className = "link-item";
      const initial = link.title.charAt(0).toUpperCase();
      a.innerHTML = `
                <div class="link-icon">${initial}</div>
                <span>${link.title}</span>
                <button class="remove-link" onclick="event.preventDefault(); App.removeLink(${link.id})">&times;</button>
            `;
      this.linksGrid.appendChild(a);
    });
  },

  toggleTheme() {
    this.state.theme = this.state.theme === "dark" ? "light" : "dark";
    this.applyTheme();
    localStorage.setItem("dash_theme", this.state.theme);
  },

  applyTheme() {
    this.body.className =
      this.state.theme === "light" ? "light-mode" : "dark-mode";
  },

  renderAll() {
    this.applyTheme();
    this.nameEl.innerText = this.state.userName;
    this.renderTasks();
    this.renderLinks();
    this.renderTimer();
  },
};

document.addEventListener("DOMContentLoaded", () => App.init());
window.App = App;
