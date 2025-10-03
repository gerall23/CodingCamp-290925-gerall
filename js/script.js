// Array untuk menyimpan semua tasks
let tasks = [];

// Mendapatkan elemen-elemen DOM
const addTaskForm = document.getElementById('addTaskForm');
const taskNameInput = document.getElementById('taskName');
const taskTimeInput = document.getElementById('taskTime');
const taskDateInput = document.getElementById('taskDate');
const taskDayInput = document.getElementById('taskDay');
const activeTaskList = document.getElementById('activeTaskList');
const completedTaskList = document.getElementById('completedTaskList');
const resetBtn = document.getElementById('resetBtn');
const activeBadge = document.getElementById('activeBadge');
const completedBadge = document.getElementById('completedBadge');
const totalStat = document.getElementById('totalStat');
const activeStat = document.getElementById('activeStat');
const completedStat = document.getElementById('completedStat');

// ⬇️ Tambahan filter untuk completed tasks
const filterDaySelect = document.getElementById('filterDay');

// Event listener untuk form submit (menambah task)
addTaskForm.addEventListener('submit', function(e) {
    e.preventDefault();
    addTask();
});

// Event listener untuk button reset
resetBtn.addEventListener('click', resetCompletedTasks);

// Event listener untuk filter hari di completed tasks
if (filterDaySelect) {
    filterDaySelect.addEventListener('change', function () {
        renderTasks();
    });
}

// Fungsi untuk menambah task baru
// Fungsi untuk disable jam yang sudah dipakai
function disableUsedTimes() {
    // reset semua option jadi aktif
    [...taskTimeInput.options].forEach(opt => opt.disabled = false);

    // cari jam yang sudah dipakai sesuai hari yang dipilih
    const usedTimes = tasks
        .filter(t => t.day === taskDayInput.value)
        .map(t => t.time);

    // disable option yang sudah dipakai
    [...taskTimeInput.options].forEach((opt, i, arr) => {
        if (usedTimes.includes(opt.value)) {
            opt.disabled = true;

            // kalau option yang sekarang kepilih ternyata bentrok → auto geser ke jam setelahnya
            if (taskTimeInput.value === opt.value) {
                let nextIndex = i + 1;
                while (nextIndex < arr.length && arr[nextIndex].disabled) {
                    nextIndex++;
                }
                // kalau ada jam berikutnya yang masih free → geser ke situ
                if (nextIndex < arr.length) {
                    taskTimeInput.value = arr[nextIndex].value;
                } else {
                    // kalau semua full → kosongin aja
                    taskTimeInput.value = "";
                }
            }
        }
    });
}

// Fungsi untuk menambah task baru
function addTask() {
    const taskName = taskNameInput.value.trim();
    const taskTime = taskTimeInput.value;
    const taskDate = taskDateInput.value;
    const taskDay = taskDayInput.value;

    if (!taskName || !taskTime || !taskDate || !taskDay) {
        alert('⚠️ Mohon lengkapi semua field!');
        return;
    }

    // Cek slot bentrok (double proteksi)
    const isDuplicate = tasks.some(t => t.day === taskDay && t.time === taskTime && !t.completed);
    if (isDuplicate) {
        alert(`⚠️ Slot jam ${taskTime} pada hari ${taskDay} sudah terpakai!`);
        disableUsedTimes(); // refresh disabled options
        return;
    }

    const newTask = {
        id: Date.now(),
        name: taskName,
        time: taskTime,
        date: taskDate,
        day: taskDay,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    addTaskForm.reset();
    renderTasks();
    updateStats();

    disableUsedTimes(); // refresh setelah tambah task
}

// Auto-update day saat date berubah
taskDateInput.addEventListener('change', function() {
    const selectedDate = new Date(this.value + 'T00:00:00');
    const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    const dayName = days[selectedDate.getDay()];
    taskDayInput.value = dayName;
    disableUsedTimes(); // update opsi waktu tiap kali ganti tanggal
});

// Kalau ganti hari manual
taskDayInput.addEventListener("change", disableUsedTimes);

// Jalankan sekali pas awal load
window.addEventListener('DOMContentLoaded', disableUsedTimes);


// Fungsi untuk menandai task sebagai selesai
function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = true;
        renderTasks();
        updateStats();
    }
}

// Fungsi untuk menghapus task (dari active task)
function deleteTask(id) {
    if (confirm('🗑️ Yakin ingin menghapus task ini?')) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
        updateStats();
    }
}

// Fungsi untuk reset semua completed tasks
function resetCompletedTasks() {
    const completedCount = tasks.filter(t => t.completed).length;

    if (completedCount === 0) {
        alert('ℹ️ Tidak ada task yang selesai untuk direset!');
        return;
    }

    if (confirm(`🗑️ Yakin ingin menghapus ${completedCount} task yang sudah selesai?`)) {
        tasks = tasks.filter(t => !t.completed);
        renderTasks();
        updateStats();
        alert('✅ Completed tasks berhasil direset!');
    }
}

// Fungsi untuk render/menampilkan tasks
function renderTasks() {
    const activeTasks = tasks.filter(t => !t.completed);
    const completedTasks = tasks.filter(t => t.completed);

    renderActiveTaskList(activeTasks);
    renderCompletedTaskList(completedTasks);

    activeBadge.textContent = activeTasks.length;
    completedBadge.textContent = completedTasks.length;
}

// Fungsi untuk render active task list
function renderActiveTaskList(activeTasks) {
    if (activeTasks.length === 0) {
        activeTaskList.innerHTML = `
            <section class="empty-state">
                <div class="empty-icon" aria-hidden="true">💪</div>
                <p class="empty-text">No active tasks yet!<br>Let's get productive!</p>
            </section>
        `;
        return;
    }

    let html = '';
    activeTasks.forEach(task => {
        html += `
            <article class="task-item">
                <div class="task-header">
                    <div class="task-text">${task.name}</div>
                </div>
                <section class="task-meta">
                    <span>🕐 ${task.time}</span>
                    <span>📅 ${task.day}</span>
                    <span>📆 ${formatDate(task.date)}</span>
                </section>
                <div class="task-actions">
                    <button class="btn-small btn-complete" onclick="completeTask(${task.id})" aria-label="Complete ${task.name}">
                        ✓ Complete
                    </button>
                    <button class="btn-small btn-delete" onclick="deleteTask(${task.id})" aria-label="Delete ${task.name}">
                        ✕ Delete
                    </button>
                </div>
            </article>
        `;
    });

    activeTaskList.innerHTML = html;
}

// Fungsi untuk render completed task list (dengan filter hari)
function renderCompletedTaskList(completedTasks) {
    const selectedDay = filterDaySelect ? filterDaySelect.value : "all";

    let filteredTasks = completedTasks;
    if (selectedDay !== "all") {
        filteredTasks = completedTasks.filter(task => task.day === selectedDay);
    }

    if (filteredTasks.length === 0) {
        completedTaskList.innerHTML = `
            <section class="empty-state">
                <div class="empty-icon" aria-hidden="true">🎯</div>
                <p class="empty-text">No completed tasks for ${selectedDay === "all" ? "any day" : selectedDay}!<br>Start crushing your goals!</p>
            </section>
        `;
        return;
    }

    let html = '';
    filteredTasks.forEach(task => {
        html += `
            <article class="task-item completed">
                <div class="task-header">
                    <div class="task-text">${task.name}</div>
                </div>
                <section class="task-meta">
                    <span>🕐 ${task.time}</span>
                    <span>📅 ${task.day}</span>
                    <span>📆 ${formatDate(task.date)}</span>
                </section>
            </article>
        `;
    });

    completedTaskList.innerHTML = html;
}

// Fungsi untuk format tanggal menjadi lebih readable
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

// Fungsi untuk update statistik di footer
function updateStats() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;

    totalStat.textContent = total;
    activeStat.textContent = active;
    completedStat.textContent = completed;
}

// Set default date ke hari ini saat page load
window.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    taskDateInput.value = today;

    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const currentDay = days[new Date().getDay()];
    taskDayInput.value = currentDay;

    renderTasks();
    updateStats();
});

// Auto-update day saat date berubah
taskDateInput.addEventListener('change', function() {
    const selectedDate = new Date(this.value + 'T00:00:00');
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const dayName = days[selectedDate.getDay()];
    taskDayInput.value = dayName;
});
