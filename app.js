
// Get HTML elements
let tasks = [];

const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");
const filters = document.querySelector(".filters");
const clearButton = document.getElementById("clear-completed");

let currentFilter = "all";

// Load tasks from LocalStorage
function load() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        if (!savedTasks) return [];

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) return [];

        return parsedTasks.filter(task =>
            task &&
            typeof task.id === "number" &&
            typeof task.text === "string" &&
            typeof task.done === "boolean"
        );

    } catch (error) {
        return [];
    }
}

// Save tasks
function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function render() {
    list.replaceChildren();

    let visibleTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.done;
        if (currentFilter === "done") return task.done;
        return true;
    });

    visibleTasks.forEach(task => {
        const li = document.createElement("li");
        li.dataset.id = task.id;

        if (task.done) {
            li.classList.add("done");
        }

        const label = document.createElement("span");
        label.textContent = task.text;

        const toggleButton = document.createElement("button");
        toggleButton.textContent = task.done ? "Undo" : "Done";
        toggleButton.dataset.action = "toggle";
        toggleButton.type = "button";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.type = "button";

        li.append(label, toggleButton, deleteButton);
        list.append(li);
    });

    const remaining = tasks.filter(task => !task.done).length;

    count.textContent = remaining + " tasks left";

    filters.querySelectorAll("button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

// Add new task
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = input.value.trim();

    if (text === "") {
        input.focus();
        return;
    }

    tasks.push({
        id: Date.now(),
        text: text,
        done: false
    });

    input.value = "";

    save();
    render();

    input.focus();
});

// Complete and delete tasks
list.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const li = button.closest("li");

    if (!li) return;

    const id = Number(li.dataset.id);

    if (button.dataset.action === "delete") {
        tasks = tasks.filter(task => task.id !== id);
    }

    if (button.dataset.action === "toggle") {
        tasks.forEach(task => {
            if (task.id === id) {
                task.done = !task.done;
            }
        });
    }

    save();
    render();
});

// Filter tasks
filters.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-filter]");

    if (!button) return;

    currentFilter = button.dataset.filter;
    render();
});

// Clear completed tasks
clearButton.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.done);

    save();
    render();
});

// Start application
tasks = load();
render();
