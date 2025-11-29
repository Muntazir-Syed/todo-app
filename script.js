// ------------------------
// ELEMENTS
// ------------------------
const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const categorySelect = document.getElementById("task-category");
const prioritySelect = document.getElementById("task-priority");
const themeSwitch = document.getElementById("theme-switch");
const searchInput = document.getElementById("search-input");

// ------------------------
// LIVE TIME
// ------------------------
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    document.getElementById("live-time").textContent = "⏰ " + timeString;
}
setInterval(updateTime, 1000);
updateTime();

// ------------------------
// LOAD TASKS
// ------------------------
document.addEventListener("DOMContentLoaded", () => {
    loadTasks();
    loadTheme();
});

// ------------------------
// ADD TASK
// ------------------------
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", e => { if(e.key==="Enter") addTask(); });

function addTask(){
    const text = taskInput.value.trim();
    if(!text) return;
    const category = categorySelect.value;
    const priority = prioritySelect.value;
    const now = new Date();
    const timeAdded = now.toLocaleTimeString();

    const task = { text, category, priority, time:timeAdded, completed:false };
    createTask(task);
    saveTask(task);
    taskInput.value="";
    applySearch();
}

// ------------------------
// CREATE TASK
// ------------------------
function createTask(task){
    const li = document.createElement("li");
    li.className="task";
    if(task.completed) li.classList.add("completed");

    li.innerHTML=`
        <div class="task-text">
            <strong>${task.text}</strong>
            <span class="category-label category-${task.category}">${task.category}</span>
            <span class="category-label priority-${task.priority}">${task.priority}</span>
            <div class="time-tag">Added at: ${task.time}</div>
        </div>
        <button class="delete-btn">Delete</button>
    `;

    // Complete / toggle
    li.querySelector("strong").addEventListener("click",()=>{
        li.classList.toggle("completed");
        task.completed = li.classList.contains("completed");
        updateTask(task);
    });

    // Inline edit
    li.querySelector("strong").addEventListener("dblclick",()=>{
        const input = document.createElement("input");
        input.type="text";
        input.value=task.text;
        input.className="edit-input";
        li.querySelector("strong").replaceWith(input);
        input.focus();
        input.addEventListener("blur",()=>finishEdit(input,task,li));
        input.addEventListener("keydown",(e)=>{if(e.key==="Enter") finishEdit(input,task,li);});
    });

    // Delete
    li.querySelector(".delete-btn").addEventListener("click",()=>{
        li.remove();
        removeTask(task);
    });

    taskList.appendChild(li);
}

// ------------------------
// FINISH EDIT
// ------------------------
function finishEdit(input,task,li){
    const newText = input.value.trim();
    task.text = newText || task.text;
    updateTask(task);
    const strong = document.createElement("strong");
    strong.textContent = task.text;
    li.querySelector(".task-text").prepend(strong);
    // Re-add events
    strong.addEventListener("click",()=>{
        li.classList.toggle("completed");
        task.completed = li.classList.contains("completed");
        updateTask(task);
    });
    strong.addEventListener("dblclick",()=>{
        const newInput=document.createElement("input");
        newInput.type="text";
        newInput.value=task.text;
        newInput.className="edit-input";
        strong.replaceWith(newInput);
        newInput.focus();
        newInput.addEventListener("blur",()=>finishEdit(newInput,task,li));
        newInput.addEventListener("keydown",(e)=>{if(e.key==="Enter") finishEdit(newInput,task,li);});
    });
}

// ------------------------
// LOCAL STORAGE
// ------------------------
function saveTask(task){
    const tasks = JSON.parse(localStorage.getItem("tasks"))||[];
    tasks.push(task);
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

function loadTasks(){
    const tasks = JSON.parse(localStorage.getItem("tasks"))||[];
    tasks.forEach(task=>createTask(task));
}

function updateTask(updated){
    let tasks = JSON.parse(localStorage.getItem("tasks"))||[];
    tasks = tasks.map(t => t.time===updated.time && t.text===updated.text ? updated : t);
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

function removeTask(task){
    let tasks = JSON.parse(localStorage.getItem("tasks"))||[];
    tasks = tasks.filter(t=>!(t.time===task.time && t.text===task.text));
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

// ------------------------
// SEARCH FUNCTION
// ------------------------
searchInput.addEventListener("input", applySearch);
function applySearch(){
    const term = searchInput.value.toLowerCase();
    document.querySelectorAll(".task").forEach(li=>{
        const txt = li.querySelector("strong").textContent.toLowerCase();
        li.style.display = txt.includes(term) ? "flex" : "none";
    });
}

// ------------------------
// THEME SWITCH
// ------------------------
themeSwitch.addEventListener("change",()=>{
    document.body.classList.toggle("dark");
    localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light");
});

function loadTheme(){
    const saved = localStorage.getItem("theme");
    if(saved==="dark"){ document.body.classList.add("dark"); themeSwitch.checked=true; }
}


