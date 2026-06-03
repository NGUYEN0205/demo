// ================= GLOBAL STATE & CONFIGURATION =================
let state = {
  courses: [],
  personalBusy: [],
  solutions: [], // All combinations
  validSolutions: [], // Solutions with 0 conflicts
  conflictSolutions: [], // Solutions sorted by least conflicts
  currentSolutionIndex: 0,
  selectedSuggestionIndex: -1,
  theme: 'dark'
};

// Standard Time Slot descriptions for Vietnamese university periods
const PERIOD_TIMES = {
  1: "07:00 - 07:45",
  2: "07:50 - 08:35",
  3: "08:45 - 09:30",
  4: "09:35 - 10:20",
  5: "10:25 - 11:10",
  6: "12:30 - 13:15",
  7: "13:20 - 14:05",
  8: "14:15 - 15:00",
  9: "15:05 - 15:50",
  10: "15:55 - 16:40",
  11: "17:30 - 18:15",
  12: "18:20 - 19:05"
};

// Preset Templates
const PRESETS = {
  success: {
    courses: [
      {
        id: "C-1",
        name: "Giải tích 1",
        color: "#6366f1",
        sections: [
          {
            id: "S-1-1",
            name: "Lớp LH01",
            room: "A101",
            slots: [
              { day: 2, startPeriod: 1, numPeriods: 3 }, // Thứ 2, Tiết 1-3
              { day: 4, startPeriod: 1, numPeriods: 2 }  // Thứ 4, Tiết 1-2
            ]
          },
          {
            id: "S-1-2",
            name: "Lớp LH02",
            room: "A202",
            slots: [
              { day: 3, startPeriod: 2, numPeriods: 3 }, // Thứ 3, Tiết 2-4
              { day: 5, startPeriod: 2, numPeriods: 2 }  // Thứ 5, Tiết 2-3
            ]
          }
        ]
      },
      {
        id: "C-2",
        name: "Cơ sở dữ liệu",
        color: "#10b981",
        sections: [
          {
            id: "S-2-1",
            name: "Lớp CL01",
            room: "H3-201",
            slots: [
              { day: 2, startPeriod: 6, numPeriods: 3 }, // Thứ 2, Tiết 6-8
              { day: 5, startPeriod: 6, numPeriods: 3 }  // Thứ 5, Tiết 6-8
            ]
          },
          {
            id: "S-2-2",
            name: "Lớp CL02",
            room: "H3-302",
            slots: [
              { day: 3, startPeriod: 6, numPeriods: 3 }, // Thứ 3, Tiết 6-8
              { day: 6, startPeriod: 6, numPeriods: 3 }  // Thứ 6, Tiết 6-8
            ]
          }
        ]
      },
      {
        id: "C-3",
        name: "Lập trình Web",
        color: "#f59e0b",
        sections: [
          {
            id: "S-3-1",
            name: "Nhóm Web01",
            room: "Lab 4",
            slots: [
              { day: 4, startPeriod: 6, numPeriods: 3 }  // Thứ 4, Tiết 6-8
            ]
          },
          {
            id: "S-3-2",
            name: "Nhóm Web02",
            room: "Lab 5",
            slots: [
              { day: 6, startPeriod: 2, numPeriods: 3 }  // Thứ 6, Tiết 2-4
            ]
          }
        ]
      }
    ],
    personalBusy: [
      {
        id: "B-1",
        name: "Đi làm thêm",
        day: 3,
        startPeriod: 6,
        numPeriods: 5 // Thứ 3, Tiết 6-10
      },
      {
        id: "B-2",
        name: "Học tiếng Anh IELTS",
        day: 7,
        startPeriod: 2,
        numPeriods: 4 // Thứ 7, Tiết 2-5
      }
    ]
  },
  conflict: {
    courses: [
      {
        id: "C-101",
        name: "Cơ học đại cương",
        color: "#ef4444",
        sections: [
          {
            id: "S-101-1",
            name: "Lớp CH-L01",
            room: "B502",
            slots: [
              { day: 2, startPeriod: 2, numPeriods: 3 } // Thứ 2, Tiết 2-4
            ]
          }
        ]
      },
      {
        id: "C-102",
        name: "Giải tích 2",
        color: "#8b5cf6",
        sections: [
          {
            id: "S-102-1",
            name: "Lớp GT-L01",
            room: "A305",
            slots: [
              { day: 2, startPeriod: 3, numPeriods: 3 } // Thứ 2, Tiết 3-5
            ]
          }
        ]
      }
    ],
    personalBusy: [
      {
        id: "B-101",
        name: "Làm thêm ca sáng",
        day: 2,
        startPeriod: 1,
        numPeriods: 5 // Thứ 2, Tiết 1-5 (Chặn hết cả hai môn trên)
      }
    ]
  }
};

// ================= APP INITIALIZATION =================
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  initTheme();
  setupUI();
  populateDropdowns();
  runScheduler();
  lucide.createIcons();
});

// Load state from localStorage or set empty
function loadData() {
  const savedState = localStorage.getItem("schedule_state");
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      state.courses = parsed.courses || [];
      state.personalBusy = parsed.personalBusy || [];
      state.theme = parsed.theme || 'dark';
    } catch (e) {
      console.error("Error parsing saved state", e);
    }
  } else {
    // Default to success preset if first load
    loadPreset('success');
  }
}

function saveData() {
  localStorage.setItem("schedule_state", JSON.stringify({
    courses: state.courses,
    personalBusy: state.personalBusy,
    theme: state.theme
  }));
}

function initTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
}

// Populate start period dropdowns (1 to 12)
function populateDropdowns() {
  const busyStart = document.getElementById("busy-start");
  busyStart.innerHTML = "";
  for (let i = 1; i <= 12; i++) {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = `Tiết ${i} (${PERIOD_TIMES[i].split(" - ")[0]})`;
    busyStart.appendChild(opt);
  }
}

// Setup Event Listeners
function setupUI() {
  // Theme toggle
  document.getElementById("btn-theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    initTheme();
    saveData();
  });

  // Preset buttons
  document.getElementById("btn-load-preset-success").addEventListener("click", () => {
    loadPreset('success');
    runScheduler();
  });
  document.getElementById("btn-load-preset-conflict").addEventListener("click", () => {
    loadPreset('conflict');
    runScheduler();
  });
  document.getElementById("btn-clear-all").addEventListener("click", () => {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ môn học và lịch bận hiện tại không?")) {
      state.courses = [];
      state.personalBusy = [];
      saveData();
      runScheduler();
    }
  });

  // Modal Triggers
  document.getElementById("btn-add-course").addEventListener("click", () => {
    openCourseModal();
  });
  document.getElementById("btn-add-busy").addEventListener("click", () => {
    openBusyModal();
  });

  // Tab switching in sidebar
  const tabButtons = document.querySelectorAll(".tab-btn");
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      tabButtons.forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));
      
      btn.classList.add("active");
      const tabId = btn.getAttribute("data-tab");
      document.getElementById(tabId).classList.add("active");
    });
  });

  // Forms Submits
  document.getElementById("form-course").addEventListener("submit", handleCourseSubmit);
  document.getElementById("form-section").addEventListener("submit", handleSectionSubmit);
  document.getElementById("form-busy").addEventListener("submit", handleBusySubmit);

  // Dynamic slot row builder in section modal
  document.getElementById("btn-add-slot-row").addEventListener("click", () => {
    addSlotRowInput();
  });

  // Schedule Navigation
  document.getElementById("btn-prev-schedule").addEventListener("click", () => {
    navigateSchedule(-1);
  });
  document.getElementById("btn-next-schedule").addEventListener("click", () => {
    navigateSchedule(1);
  });
}

function loadPreset(key) {
  const preset = PRESETS[key];
  if (preset) {
    state.courses = JSON.parse(JSON.stringify(preset.courses));
    state.personalBusy = JSON.parse(JSON.stringify(preset.personalBusy));
    saveData();
  }
}

// ================= MODAL CONTROLLERS =================
function openModal(id) {
  const modal = document.getElementById(id);
  modal.style.display = "flex";
  setTimeout(() => {
    modal.classList.add("active");
  }, 10);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("active");
  setTimeout(() => {
    modal.style.display = "none";
  }, 200);
}

window.closeModal = closeModal; // Expose to HTML inline onclick

function openCourseModal(courseId = null) {
  const form = document.getElementById("form-course");
  form.reset();
  
  if (courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (course) {
      document.getElementById("modal-course-title").textContent = "Sửa môn học";
      document.getElementById("form-course-id").value = course.id;
      document.getElementById("course-name").value = course.name;
      const colorRadio = form.querySelector(`input[name="course-color"][value="${course.color}"]`);
      if (colorRadio) colorRadio.checked = true;
    }
  } else {
    document.getElementById("modal-course-title").textContent = "Thêm môn học mới";
    document.getElementById("form-course-id").value = "";
    // Pick a random color for default
    const radios = form.querySelectorAll('input[name="course-color"]');
    const randomIndex = Math.floor(Math.random() * radios.length);
    radios[randomIndex].checked = true;
  }
  
  openModal("modal-course");
}

function openSectionModal(courseId, sectionId = null) {
  const form = document.getElementById("form-section");
  form.reset();
  
  document.getElementById("form-section-course-id").value = courseId;
  const container = document.getElementById("section-slots-container");
  container.innerHTML = "";
  
  const course = state.courses.find(c => c.id === courseId);
  const section = course && sectionId ? course.sections.find(s => s.id === sectionId) : null;
  
  if (section) {
    document.getElementById("modal-section-title").textContent = `Sửa lớp học phần (${getCourseName(courseId)})`;
    document.getElementById("form-section-id").value = section.id;
    document.getElementById("section-name").value = section.name;
    document.getElementById("section-room").value = section.room || "";
    
    section.slots.forEach(slot => {
      addSlotRowInput(slot);
    });
  } else {
    document.getElementById("modal-section-title").textContent = `Thêm lớp học phần (${getCourseName(courseId)})`;
    document.getElementById("form-section-id").value = "";
    addSlotRowInput(); // Add at least one row by default
  }
  
  openModal("modal-section");
}

function addSlotRowInput(slot = null) {
  const container = document.getElementById("section-slots-container");
  const row = document.createElement("div");
  row.className = "slot-row-builder";
  
  // Unique id for removing
  const rowId = "row-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4);
  row.id = rowId;
  
  // HTML template for a slot input row
  row.innerHTML = `
    <div style="flex: 2">
      <label>Thứ</label>
      <select class="form-control select-day">
        <option value="2" ${slot && slot.day === 2 ? 'selected' : ''}>Thứ 2</option>
        <option value="3" ${slot && slot.day === 3 ? 'selected' : ''}>Thứ 3</option>
        <option value="4" ${slot && slot.day === 4 ? 'selected' : ''}>Thứ 4</option>
        <option value="5" ${slot && slot.day === 5 ? 'selected' : ''}>Thứ 5</option>
        <option value="6" ${slot && slot.day === 6 ? 'selected' : ''}>Thứ 6</option>
        <option value="7" ${slot && slot.day === 7 ? 'selected' : ''}>Thứ 7</option>
        <option value="8" ${slot && slot.day === 8 ? 'selected' : ''}>Chủ Nhật</option>
      </select>
    </div>
    <div style="flex: 2">
      <label>Tiết Bắt đầu</label>
      <select class="form-control select-start">
        ${Array.from({length: 12}, (_, i) => i + 1).map(p => `
          <option value="${p}" ${slot && slot.startPeriod === p ? 'selected' : ''}>Tiết ${p}</option>
        `).join('')}
      </select>
    </div>
    <div style="flex: 2">
      <label>Số tiết học</label>
      <select class="form-control select-num">
        ${Array.from({length: 6}, (_, i) => i + 1).map(n => `
          <option value="${n}" ${slot && slot.numPeriods === n ? 'selected' : ''}>${n} tiết</option>
        `).join('')}
      </select>
    </div>
    <button type="button" class="btn btn-card-action danger btn-remove-slot-row" onclick="removeSlotRow('${rowId}')" title="Xóa buổi này">
      <i data-lucide="minus-circle"></i>
    </button>
  `;
  
  container.appendChild(row);
  lucide.createIcons();
}

window.removeSlotRow = function(rowId) {
  const row = document.getElementById(rowId);
  const container = document.getElementById("section-slots-container");
  // Don't remove if it's the last one
  if (container.children.length > 1) {
    row.remove();
  } else {
    alert("Một lớp học phần phải có ít nhất 1 buổi học!");
  }
};

function openBusyModal(busyId = null) {
  const form = document.getElementById("form-busy");
  form.reset();
  
  if (busyId) {
    const busy = state.personalBusy.find(b => b.id === busyId);
    if (busy) {
      document.getElementById("modal-busy-title").textContent = "Sửa lịch bận cá nhân";
      document.getElementById("form-busy-id").value = busy.id;
      document.getElementById("busy-name").value = busy.name;
      document.getElementById("busy-day").value = busy.day;
      document.getElementById("busy-start").value = busy.startPeriod;
      document.getElementById("busy-num").value = busy.numPeriods;
    }
  } else {
    document.getElementById("modal-busy-title").textContent = "Thêm lịch bận cá nhân";
    document.getElementById("form-busy-id").value = "";
  }
  
  openModal("modal-busy");
}

// Helper to get Course Name from ID
function getCourseName(courseId) {
  const course = state.courses.find(c => c.id === courseId);
  return course ? course.name : "";
}

// ================= FORM SUBMISSION HANDLERS =================

function handleCourseSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("form-course-id").value;
  const name = document.getElementById("course-name").value.trim();
  const color = document.querySelector('input[name="course-color"]:checked').value;
  
  if (id) {
    // Edit Mode
    const course = state.courses.find(c => c.id === id);
    if (course) {
      course.name = name;
      course.color = color;
    }
  } else {
    // Add Mode
    state.courses.push({
      id: "C-" + Date.now(),
      name: name,
      color: color,
      sections: []
    });
  }
  
  saveData();
  closeModal("modal-course");
  runScheduler();
}

function handleSectionSubmit(e) {
  e.preventDefault();
  const courseId = document.getElementById("form-section-course-id").value;
  const id = document.getElementById("form-section-id").value;
  const name = document.getElementById("section-name").value.trim();
  const room = document.getElementById("section-room").value.trim();
  
  // Read slots
  const slotRows = document.querySelectorAll("#section-slots-container .slot-row-builder");
  const slots = [];
  
  slotRows.forEach(row => {
    const day = parseInt(row.querySelector(".select-day").value);
    const startPeriod = parseInt(row.querySelector(".select-start").value);
    const numPeriods = parseInt(row.querySelector(".select-num").value);
    slots.push({ day, startPeriod, numPeriods });
  });
  
  const course = state.courses.find(c => c.id === courseId);
  if (!course) return;
  
  if (id) {
    // Edit Section
    const section = course.sections.find(s => s.id === id);
    if (section) {
      section.name = name;
      section.room = room;
      section.slots = slots;
    }
  } else {
    // Add Section
    course.sections.push({
      id: "S-" + Date.now(),
      name: name,
      room: room,
      slots: slots
    });
  }
  
  saveData();
  closeModal("modal-section");
  runScheduler();
}

function handleBusySubmit(e) {
  e.preventDefault();
  const id = document.getElementById("form-busy-id").value;
  const name = document.getElementById("busy-name").value.trim();
  const day = parseInt(document.getElementById("busy-day").value);
  const startPeriod = parseInt(document.getElementById("busy-start").value);
  const numPeriods = parseInt(document.getElementById("busy-num").value);
  
  if (id) {
    // Edit
    const busy = state.personalBusy.find(b => b.id === id);
    if (busy) {
      busy.name = name;
      busy.day = day;
      busy.startPeriod = startPeriod;
      busy.numPeriods = numPeriods;
    }
  } else {
    // Add
    state.personalBusy.push({
      id: "B-" + Date.now(),
      name: name,
      day: day,
      startPeriod: startPeriod,
      numPeriods: numPeriods
    });
  }
  
  saveData();
  closeModal("modal-busy");
  runScheduler();
}

// Delete functions exposed globally
window.deleteCourse = function(id) {
  if (confirm("Xóa môn học này sẽ xóa toàn bộ lớp học phần thuộc môn học này. Bạn có đồng ý?")) {
    state.courses = state.courses.filter(c => c.id !== id);
    saveData();
    runScheduler();
  }
};

window.deleteSection = function(courseId, sectionId) {
  if (confirm("Bạn có chắc muốn xóa lớp học phần này?")) {
    const course = state.courses.find(c => c.id === courseId);
    if (course) {
      course.sections = course.sections.filter(s => s.id !== sectionId);
      saveData();
      runScheduler();
    }
  }
};

window.deleteBusy = function(id) {
  if (confirm("Bạn có chắc muốn xóa lịch bận này?")) {
    state.personalBusy = state.personalBusy.filter(b => b.id !== id);
    saveData();
    runScheduler();
  }
};

// ================= SCHEDULING ALGORITHM =================

function runScheduler() {
  renderSidebarLists();
  
  // Filter courses that have at least one section
  const activeCourses = state.courses.filter(c => c.sections && c.sections.length > 0);
  
  if (activeCourses.length === 0) {
    state.solutions = [];
    state.validSolutions = [];
    state.conflictSolutions = [];
    state.currentSolutionIndex = 0;
    state.selectedSuggestionIndex = -1;
    renderStatusAndAnalysis();
    renderCalendar(null);
    return;
  }
  
  // Generate all possible combinations
  const allCombos = [];
  
  function backtrack(courseIndex, currentSelection) {
    if (courseIndex === activeCourses.length) {
      allCombos.push({ ...currentSelection });
      return;
    }
    
    const course = activeCourses[courseIndex];
    for (const section of course.sections) {
      currentSelection[course.id] = section.id;
      backtrack(courseIndex + 1, currentSelection);
    }
  }
  
  backtrack(0, {});
  
  // Evaluate each combination
  const evaluatedSolutions = allCombos.map(combo => {
    return evaluateCombo(combo, activeCourses);
  });
  
  // Separate valid and conflict-laden solutions
  state.validSolutions = evaluatedSolutions.filter(sol => sol.conflictCount === 0);
  
  // If no valid solution, sort and filter the ones with minimal conflicts
  if (state.validSolutions.length === 0) {
    // Sort ascending by conflict period count
    state.conflictSolutions = evaluatedSolutions.sort((a, b) => a.conflictCount - b.conflictCount);
    state.solutions = state.conflictSolutions;
    state.selectedSuggestionIndex = 0; // Default to first suggested option
    state.currentSolutionIndex = 0;
  } else {
    state.solutions = state.validSolutions;
    state.conflictSolutions = [];
    state.selectedSuggestionIndex = -1;
    state.currentSolutionIndex = 0;
  }
  
  renderStatusAndAnalysis();
  
  const currentSol = state.solutions[state.currentSolutionIndex] || null;
  renderCalendar(currentSol);
}

// Evaluate a single combination of sections and compute occupied cells and overlaps
function evaluateCombo(selection, activeCourses) {
  // Representation grid: grid[day][period] -> array of events occupying this slot
  // days: 2..8 (Mon-Sun), periods: 1..12
  const grid = Array.from({ length: 9 }, () => Array.from({ length: 13 }, () => []));
  
  // 1. Add Personal Busy Slots
  state.personalBusy.forEach(busy => {
    for (let p = busy.startPeriod; p < busy.startPeriod + busy.numPeriods; p++) {
      if (p <= 12) {
        grid[busy.day][p].push({
          type: 'busy',
          id: busy.id,
          name: busy.name
        });
      }
    }
  });
  
  // 2. Add Selected Course Sections
  activeCourses.forEach(course => {
    const sectionId = selection[course.id];
    const section = course.sections.find(s => s.id === sectionId);
    if (section) {
      section.slots.forEach(slot => {
        for (let p = slot.startPeriod; p < slot.startPeriod + slot.numPeriods; p++) {
          if (p <= 12) {
            grid[slot.day][p].push({
              type: 'course',
              courseId: course.id,
              courseName: course.name,
              color: course.color,
              sectionId: section.id,
              sectionName: section.name,
              room: section.room || ""
            });
          }
        }
      });
    }
  });
  
  // 3. Count conflicts and gather conflict details
  let conflictCount = 0;
  const conflicts = [];
  
  for (let d = 2; d <= 8; d++) {
    for (let p = 1; p <= 12; p++) {
      const cellItems = grid[d][p];
      if (cellItems.length > 1) {
        // This slot is conflicted
        conflictCount++; // 1 conflict point per overlapping period cell
        conflicts.push({
          day: d,
          period: p,
          items: [...cellItems]
        });
      }
    }
  }
  
  return {
    selection,
    grid,
    conflictCount,
    conflicts
  };
}

// Compile bottleneck analysis statistics over conflicts
function analyzeBottlenecks() {
  // If there are valid schedules, no bottleneck analysis is shown.
  if (state.validSolutions.length > 0 || state.solutions.length === 0) return [];
  
  // We look at the conflicts in our top recommended solutions (let's say top 3)
  // or examine the first solution (least conflicts solution)
  const bestConflictSolution = state.solutions[0];
  if (!bestConflictSolution || !bestConflictSolution.conflicts) return [];
  
  // Format conflict details for display
  const details = [];
  const groupedConflicts = {};
  
  bestConflictSolution.conflicts.forEach(c => {
    const dayStr = `Thứ ${c.day === 8 ? 'Nhật' : c.day}`;
    // Create unique key for the combination of colliding elements in this slot
    const names = c.items.map(item => {
      if (item.type === 'course') return `[Môn] ${item.courseName} (${item.sectionName})`;
      return `[Lịch bận] ${item.name}`;
    });
    
    const collisionKey = names.sort().join(" trùng với ");
    const timeKey = `${dayStr} Tiết ${c.period}`;
    
    if (!groupedConflicts[collisionKey]) {
      groupedConflicts[collisionKey] = [];
    }
    groupedConflicts[collisionKey].push(timeKey);
  });
  
  Object.keys(groupedConflicts).forEach(collision => {
    const times = groupedConflicts[collision];
    // Compact times, e.g. "Thứ 2 Tiết 3, Thứ 2 Tiết 4" -> "Thứ 2 Tiết 3-4"
    details.push({
      collision: collision,
      timeText: compactTimes(times)
    });
  });
  
  return details;
}

// Helper to compact list of times
function compactTimes(times) {
  // Simple representation for display
  return times.join(", ");
}

// ================= SIDEBAR RENDERING =================

function renderSidebarLists() {
  // 1. Render Courses
  const courseContainer = document.getElementById("course-list-container");
  courseContainer.innerHTML = "";
  
  if (state.courses.length === 0) {
    courseContainer.innerHTML = `
      <div class="empty-state">
        <i data-lucide="book-open" class="empty-icon"></i>
        <p>Chưa có môn học nào. Nhấn "Thêm Môn" hoặc nạp dữ liệu mẫu để bắt đầu.</p>
      </div>
    `;
  } else {
    state.courses.forEach(course => {
      const card = document.createElement("div");
      card.className = "course-card";
      
      const sectionsHtml = course.sections && course.sections.length > 0 
        ? course.sections.map(sec => {
            const timeLabels = sec.slots.map(s => {
              const dayStr = s.day === 8 ? "CN" : `T${s.day}`;
              return `${dayStr}: ${s.startPeriod}-${s.startPeriod + s.numPeriods - 1}`;
            }).join(" | ");
            
            return `
              <div class="section-item">
                <div class="section-meta">
                  <span class="section-title">${sec.name} ${sec.room ? `(${sec.room})` : ''}</span>
                  <span class="section-schedule">${timeLabels}</span>
                </div>
                <div class="course-actions">
                  <button class="btn-card-action" onclick="openSectionModal('${course.id}', '${sec.id}')" title="Sửa lớp HP">
                    <i data-lucide="edit-3" style="width: 14px; height: 14px;"></i>
                  </button>
                  <button class="btn-card-action danger" onclick="deleteSection('${course.id}', '${sec.id}')" title="Xóa lớp HP">
                    <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                  </button>
                </div>
              </div>
            `;
          }).join("")
        : `<p style="font-size:0.75rem; color:var(--text-muted); text-align:center;">Chưa có lớp học phần nào.</p>`;

      card.innerHTML = `
        <div class="course-header-row">
          <div class="course-info">
            <span class="color-indicator" style="background-color: ${course.color};"></span>
            <span class="course-title-text" title="${course.name}">${course.name}</span>
          </div>
          <div class="course-actions">
            <button class="btn btn-secondary btn-sm" onclick="openSectionModal('${course.id}')" style="padding: 0.25rem 0.5rem; font-size: 0.7rem;">
              + Lớp HP
            </button>
            <button class="btn-card-action" onclick="openCourseModal('${course.id}')" title="Sửa môn">
              <i data-lucide="edit-3" style="width: 15px; height: 15px;"></i>
            </button>
            <button class="btn-card-action danger" onclick="deleteCourse('${course.id}')" title="Xóa môn">
              <i data-lucide="trash-2" style="width: 15px; height: 15px;"></i>
            </button>
          </div>
        </div>
        <div class="sections-container">
          ${sectionsHtml}
        </div>
      `;
      courseContainer.appendChild(card);
    });
  }

  // 2. Render Personal Busy Slots
  const busyContainer = document.getElementById("busy-list-container");
  busyContainer.innerHTML = "";
  
  if (state.personalBusy.length === 0) {
    busyContainer.innerHTML = `
      <div class="empty-state">
        <i data-lucide="clock" class="empty-icon"></i>
        <p>Chưa có lịch bận cá nhân nào. Hãy thêm các khung giờ đi làm thêm, học tiếng Anh,...</p>
      </div>
    `;
  } else {
    state.personalBusy.forEach(busy => {
      const card = document.createElement("div");
      card.className = "busy-card";
      
      const dayStr = busy.day === 8 ? "Chủ Nhật" : `Thứ ${busy.day}`;
      const periodRange = `${busy.startPeriod}-${busy.startPeriod + busy.numPeriods - 1}`;
      const timeStr = `${dayStr}, Tiết ${periodRange} (${PERIOD_TIMES[busy.startPeriod].split(" - ")[0]} - ${PERIOD_TIMES[busy.startPeriod + busy.numPeriods - 1].split(" - ")[1]})`;
      
      card.innerHTML = `
        <div class="busy-info">
          <span class="busy-title">${busy.name}</span>
          <span class="busy-time">${timeStr}</span>
        </div>
        <div class="course-actions">
          <button class="btn-card-action" onclick="openBusyModal('${busy.id}')" title="Sửa lịch bận">
            <i data-lucide="edit-3" style="width: 15px; height: 15px;"></i>
          </button>
          <button class="btn-card-action danger" onclick="deleteBusy('${busy.id}')" title="Xóa lịch bận">
            <i data-lucide="trash-2" style="width: 15px; height: 15px;"></i>
          </button>
        </div>
      `;
      busyContainer.appendChild(card);
    });
  }
  
  lucide.createIcons();
}

// ================= RESULTS HEADER & CONFLICTS RENDERING =================

function renderStatusAndAnalysis() {
  const badge = document.getElementById("status-badge");
  const msg = document.getElementById("status-message");
  const nav = document.getElementById("schedule-nav");
  const conflictPanel = document.getElementById("conflict-panel");
  
  const activeCourses = state.courses.filter(c => c.sections && c.sections.length > 0);
  
  if (activeCourses.length === 0) {
    badge.className = "status-badge neutral";
    badge.innerHTML = `<i data-lucide="info"></i> <span>Chưa có dữ liệu</span>`;
    msg.textContent = "Vui lòng nhập danh sách môn học & các lớp học phần trước.";
    nav.style.display = "none";
    conflictPanel.style.display = "none";
    lucide.createIcons();
    return;
  }
  
  // Case 1: Success (Perfect combinations exist)
  if (state.validSolutions.length > 0) {
    badge.className = "status-badge success";
    badge.innerHTML = `<i data-lucide="check-circle-2"></i> <span>Thành công</span>`;
    msg.textContent = `Tìm thấy ${state.validSolutions.length} phương án thời khóa biểu hoàn hảo (không trùng lịch).`;
    
    nav.style.display = "flex";
    document.getElementById("schedule-indicator").textContent = `Phương án ${state.currentSolutionIndex + 1} / ${state.solutions.length}`;
    conflictPanel.style.display = "none";
  } 
  // Case 2: Failure (All combinations have conflicts)
  else {
    badge.className = "status-badge failure";
    badge.innerHTML = `<i data-lucide="alert-octagon"></i> <span>Trùng lịch</span>`;
    
    const minConflicts = state.solutions[0]?.conflictCount || 0;
    msg.textContent = `Không tìm thấy phương án hoàn hảo. Đang gợi ý phương án tối ưu nhất (chỉ trùng ${minConflicts} tiết).`;
    
    nav.style.display = "flex";
    document.getElementById("schedule-indicator").textContent = `Đề xuất ${state.currentSolutionIndex + 1} / ${state.solutions.length}`;
    conflictPanel.style.display = "grid";
    
    // Render Bottleneck List
    const bottleneckContainer = document.getElementById("bottleneck-list");
    bottleneckContainer.innerHTML = "";
    const bottlenecks = analyzeBottlenecks();
    
    bottlenecks.forEach(item => {
      const li = document.createElement("li");
      li.className = "bottleneck-item";
      li.innerHTML = `
        <i data-lucide="x-circle" style="width:16px; height:16px; flex-shrink:0;"></i>
        <span><strong>${item.timeText}</strong>: ${item.collision}</span>
      `;
      bottleneckContainer.appendChild(li);
    });
    
    // Render Suggestion list of suboptimal schedules
    const sugContainer = document.getElementById("suggestion-list");
    sugContainer.innerHTML = "";
    
    // Display top 5 recommended solutions
    const maxSuggestions = Math.min(state.solutions.length, 5);
    for (let i = 0; i < maxSuggestions; i++) {
      const sol = state.solutions[i];
      const div = document.createElement("div");
      div.className = `suggestion-item ${i === state.currentSolutionIndex ? 'active' : ''}`;
      
      // Compute list of sections in this combo for preview
      const sectionsList = Object.keys(sol.selection).map(courseId => {
        const c = state.courses.find(course => course.id === courseId);
        const s = c.sections.find(sec => sec.id === sol.selection[courseId]);
        return `${c.name} (${s.name})`;
      }).join(", ");
      
      div.innerHTML = `
        <div>
          <span class="sug-title">Đề xuất ${i + 1}</span>
          <div class="sug-detail">${sectionsList}</div>
        </div>
        <span class="sug-badge">Trùng ${sol.conflictCount} tiết</span>
      `;
      
      div.addEventListener("click", () => {
        selectSuggestion(i);
      });
      
      sugContainer.appendChild(div);
    }
  }
  
  lucide.createIcons();
}

function selectSuggestion(index) {
  state.currentSolutionIndex = index;
  renderStatusAndAnalysis();
  renderCalendar(state.solutions[index]);
}

function navigateSchedule(dir) {
  if (state.solutions.length === 0) return;
  
  state.currentSolutionIndex += dir;
  if (state.currentSolutionIndex < 0) {
    state.currentSolutionIndex = state.solutions.length - 1;
  } else if (state.currentSolutionIndex >= state.solutions.length) {
    state.currentSolutionIndex = 0;
  }
  
  renderStatusAndAnalysis();
  renderCalendar(state.solutions[state.currentSolutionIndex]);
}

// ================= CALENDAR RENDERING =================

function renderCalendar(solution) {
  const gridContainer = document.getElementById("calendar-grid");
  gridContainer.innerHTML = "";
  
  // 1. Render Left Time Slots (Column 1)
  for (let r = 1; r <= 12; r++) {
    const slot = document.createElement("div");
    slot.className = "time-slot";
    slot.style.gridRow = r;
    slot.style.gridColumn = "1";
    
    // Start and End times
    const startHour = PERIOD_TIMES[r].split(" - ")[0];
    const endHour = PERIOD_TIMES[r].split(" - ")[1];
    
    slot.innerHTML = `
      <span class="period-num">Tiết ${r}</span>
      <span class="period-time">${startHour} - ${endHour}</span>
    `;
    gridContainer.appendChild(slot);
  }
  
  if (!solution) return;
  
  // 2. Draw Schedule Cards on Calendar
  // For each day (2 to 8), segment the occupied blocks
  for (let d = 2; d <= 8; d++) {
    const segments = segmentDay(d, solution.grid);
    
    segments.forEach(seg => {
      const card = document.createElement("div");
      
      // Calculate CSS Grid Coordinates via Style (Using percentage width and height)
      // Mon = Column 2, CN = Column 8
      // Start Period: 1 to 12. Grid coordinates on absolute positioning relative to parent grid container
      card.style.left = `calc(80px + ${(seg.day - 2)} * (100% - 80px) / 7 + 3px)`;
      card.style.width = `calc((100% - 80px) / 7 - 6px)`;
      card.style.top = `calc(${(seg.startPeriod - 1)} * var(--grid-row-height) + 3px)`;
      card.style.height = `calc(${seg.numPeriods} * var(--grid-row-height) - 6px)`;
      
      // Normal Card (Single occupation)
      if (seg.items.length === 1) {
        const item = seg.items[0];
        
        if (item.type === 'course') {
          card.className = "calendar-card";
          card.style.backgroundColor = item.color;
          card.style.borderLeft = "4px solid rgba(0, 0, 0, 0.25)";
          
          card.innerHTML = `
            <div class="calendar-card-title">${item.courseName}</div>
            <div class="calendar-card-detail">${item.sectionName}</div>
            ${item.room ? `<div class="calendar-card-detail" style="font-style: italic;"><i data-lucide="map-pin" style="width:10px; height:10px; display:inline-block; vertical-align:middle; margin-right:2px;"></i>${item.room}</div>` : ''}
          `;
          card.title = `${item.courseName} - Lớp ${item.sectionName} ${item.room ? `(Phòng: ${item.room})` : ''} \nThứ ${seg.day === 8 ? 'Nhật' : seg.day}, Tiết ${seg.startPeriod}-${seg.startPeriod + seg.numPeriods - 1}`;
        } else {
          // Busy Card
          card.className = "calendar-card card-busy";
          card.innerHTML = `
            <div class="calendar-card-title">${item.name}</div>
            <div class="calendar-card-detail">Lịch bận cá nhân</div>
          `;
          card.title = `Lịch bận: ${item.name} \nThứ ${seg.day === 8 ? 'Nhật' : seg.day}, Tiết ${seg.startPeriod}-${seg.startPeriod + seg.numPeriods - 1}`;
        }
      } 
      // Conflict Card (Multiple elements occupy this block)
      else if (seg.items.length > 1) {
        card.className = "calendar-card card-conflict";
        
        const names = seg.items.map(item => {
          if (item.type === 'course') return `${item.courseName} (${item.sectionName})`;
          return item.name;
        }).join(" vs ");
        
        card.innerHTML = `
          <div class="conflict-warning"><i data-lucide="alert-octagon" style="width:12px; height:12px; display:inline-block; margin-right:2px; vertical-align:middle;"></i>Trùng lịch (${seg.numPeriods}t)</div>
          <div class="conflict-items" title="${names}">${names}</div>
        `;
        card.title = `XUNG ĐỘT TRÙNG LỊCH: \n${names.replace(/ vs /g, '\n')} \nThứ ${seg.day === 8 ? 'Nhật' : seg.day}, Tiết ${seg.startPeriod}-${seg.startPeriod + seg.numPeriods - 1}`;
      }
      
      gridContainer.appendChild(card);
    });
  }
  
  lucide.createIcons();
}

// Segmentation Helper: groups contiguous periods with the same state on a single day
function segmentDay(day, occupiedGrid) {
  const segments = [];
  let currentBlock = null;

  const getCellKey = (cellItems) => {
    if (cellItems.length === 0) return 'empty';
    if (cellItems.length === 1) {
      const item = cellItems[0];
      return item.type === 'course' ? `course-${item.courseId}-${item.sectionId}` : `busy-${item.id}`;
    }
    // If conflict, make a unique key based on all involved items
    const keys = cellItems.map(item => {
      return item.type === 'course' ? `course-${item.courseId}-${item.sectionId}` : `busy-${item.id}`;
    });
    return 'conflict-' + keys.sort().join('|');
  };

  for (let p = 1; p <= 12; p++) {
    const items = occupiedGrid[day][p];
    const key = getCellKey(items);
    
    if (currentBlock && currentBlock.key === key) {
      currentBlock.numPeriods++;
    } else {
      if (currentBlock && currentBlock.key !== 'empty') {
        segments.push(currentBlock);
      }
      currentBlock = {
        key: key,
        day: day,
        startPeriod: p,
        numPeriods: 1,
        items: items
      };
    }
  }
  
  if (currentBlock && currentBlock.key !== 'empty') {
    segments.push(currentBlock);
  }
  
  return segments;
}
