const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const formError = document.getElementById("form-error");
const taskTimeInput = document.getElementById("task-time");
const timeLabel = document.getElementById("time-label");
const pendingTime = document.getElementById("pending-time");
const pendingCount = document.getElementById("pending-count");
const insightText = document.getElementById("insight-text");
const filterButtons = [...document.querySelectorAll(".filter-btn")];

const STORAGE_KEY = "student-task-manager.tasks";

let tasks = loadTasks();
let activeFilter = "all";

updateTimeLabel(Number(taskTimeInput.value));
render();

taskTimeInput.addEventListener("input", () => {
  updateTimeLabel(Number(taskTimeInput.value));
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

  const name = document.getElementById("task-name").value.trim();
  const category = document.getElementById("task-category").value;
  const priority = document.getElementById("task-priority").value;
  const estimatedMinutes = Number(taskTimeInput.value);

  if (!name) {
    formError.textContent = "Task is required.";
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    name,
    category,
    priority,
    estimatedMinutes,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  document.getElementById("task-priority").value = "medium";
  document.getElementById("task-category").value = "classes";
  taskTimeInput.value = "30";
  updateTimeLabel(30);
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter || "all";
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

taskList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const action = target.dataset.action;
  const taskId = target.dataset.id;
  if (!action || !taskId) return;

  if (action === "toggle") {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
  }

  if (action === "delete") {
    tasks = tasks.filter((task) => task.id !== taskId);
  }

  saveTasks();
  render();
});

function render() {
  const remainingTasks = tasks.filter((task) => !task.completed);
  const totalMinutes = remainingTasks.reduce((sum, task) => sum + task.estimatedMinutes, 0);
  pendingTime.textContent = formatHoursAndMinutes(totalMinutes);
  pendingCount.textContent = `${remainingTasks.length} task${remainingTasks.length === 1 ? "" : "s"} remaining`;

  const completedTasks = tasks.filter((task) => task.completed).length;
  if (completedTasks === 0) {
    insightText.textContent = "Complete some tasks to see your estimation accuracy!";
  } else {
    insightText.textContent = `Great progress: you've completed ${completedTasks} task${completedTasks === 1 ? "" : "s"} so far.`;
  }

  const filteredTasks = tasks.filter((task) => {
    if (activeFilter === "all") return true;
    return task.category === activeFilter;
  });

  taskList.innerHTML = "";
  const showEmpty = filteredTasks.length === 0;
  emptyState.style.display = showEmpty ? "block" : "none";
  taskList.style.display = showEmpty ? "none" : "grid";

  filteredTasks.forEach((task) => {
    const item = document.createElement("article");
    item.className = "task-item";
    item.innerHTML = `
      <div class="task-main">
        <p class="task-title">${escapeHtml(task.name)}</p>
        <p class="task-meta">${capitalize(task.category)} | ${capitalize(task.priority)} priority | ${formatMinutes(task.estimatedMinutes)}</p>
      </div>
      <div class="task-actions">
        <button type="button" class="complete-btn" data-action="toggle" data-id="${task.id}">
          ${task.completed ? "Undo" : "Done"}
        </button>
        <button type="button" class="delete-btn" data-action="delete" data-id="${task.id}">
          Delete
        </button>
      </div>
    `;
    taskList.appendChild(item);
  });
}

function updateTimeLabel(minutes) {
  timeLabel.textContent = `Estimated Time: ${formatMinutes(minutes)}`;
}

function formatHoursAndMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (remainder === 0) return `${hours} hr${hours === 1 ? "" : "s"}`;
  return `${hours}h ${remainder}m`;
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function capitalize(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}
