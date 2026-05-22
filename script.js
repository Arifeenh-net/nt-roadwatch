// NT RoadWatch interactive prototype - script.js
// This is a front-end university prototype. Data is saved in localStorage only.

const STORAGE_KEY = "ntRoadWatchReports";

const sampleReports = [
  {
    id: "RPT-1021",
    type: "Pothole",
    location: "Roystonea Avenue, Palmerston NT",
    description: "Large pothole close to the left lane near the roundabout.",
    priority: "High",
    status: "In Progress",
    contractor: "Top End Road Repairs",
    date: "18 May 2026"
  },
  {
    id: "RPT-1022",
    type: "Damaged road sign",
    location: "Stuart Highway, Darwin NT",
    description: "Road sign is bent and difficult to read.",
    priority: "Medium",
    status: "Submitted",
    contractor: "",
    date: "20 May 2026"
  },
  {
    id: "RPT-1023",
    type: "Road debris",
    location: "Temple Terrace, Palmerston NT",
    description: "Tree branch obstructed part of the road shoulder.",
    priority: "Low",
    status: "Resolved",
    contractor: "Territory Maintenance",
    date: "16 May 2026"
  }
];

const roleSelect = document.getElementById("role");
const toast = document.getElementById("toast");

function getReports() {
  const savedReports = localStorage.getItem(STORAGE_KEY);

  if (!savedReports) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleReports));
    return [...sampleReports];
  }

  return JSON.parse(savedReports);
}

function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function statusClass(status) {
  return status.replaceAll(" ", "-");
}

function badge(status) {
  return `<span class="badge ${statusClass(status)}">${status}</span>`;
}

function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.toggle("active", screen.id === screenId);
  });

  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.target === screenId);
  });

  document.getElementById("navMenu").classList.remove("open");
  window.scrollTo(0, 0);
}

function renderHome() {
  const reports = getReports();

  const statistics = [
    ["Total Reports", reports.length, "in prototype"],
    ["Submitted", reports.filter(report => report.status === "Submitted").length, "awaiting review"],
    ["In Progress", reports.filter(report => report.status === "In Progress").length, "repairs underway"],
    ["Resolved", reports.filter(report => report.status === "Resolved").length, "completed"]
  ];

  document.getElementById("homeStatistics").innerHTML = statistics
    .map(stat => `
      <div class="stat-card">
        <small>${stat[0]}</small>
        <strong>${stat[1]}</strong>
        <span>${stat[2]}</span>
      </div>
    `)
    .join("");

  document.getElementById("recentIssues").innerHTML = reports
    .slice()
    .reverse()
    .slice(0, 3)
    .map(report => `
      <div class="issue">
        <div>
          <h3>${report.type}</h3>
          <p>${report.location}</p>
        </div>
        ${badge(report.status)}
      </div>
    `)
    .join("");
}

function renderResidentReports() {
  const selectedStatus = document.getElementById("statusFilter").value;

  const reports = getReports()
    .filter(report => selectedStatus === "All" || report.status === selectedStatus)
    .reverse();

  const reportList = document.getElementById("reportList");

  if (reports.length === 0) {
    reportList.innerHTML = `<div class="empty-message">No reports match the selected status.</div>`;
    return;
  }

  reportList.innerHTML = reports
    .map(report => `
      <article class="report-card">
        <div class="report-top">
          <div>
            <h3>${report.id}: ${report.type}</h3>
            <p>${report.location}</p>
          </div>
          ${badge(report.status)}
        </div>
        <p>${report.description}</p>
        <div class="report-meta">
          <span><strong>Submitted:</strong> ${report.date}</span>
          <span><strong>Priority:</strong> ${report.priority}</span>
          <span><strong>Contractor:</strong> ${report.contractor || "Not assigned"}</span>
        </div>
      </article>
    `)
    .join("");
}

function renderCouncilPage() {
  const reports = getReports();
  const authorised = roleSelect.value === "Council Officer";

  document.getElementById("councilAccess").classList.toggle("hidden", authorised);
  document.getElementById("councilPanel").classList.toggle("hidden", !authorised);

  const statistics = [
    ["Awaiting Review", reports.filter(report => report.status === "Submitted").length],
    ["Active Work", reports.filter(report => ["Assigned", "In Progress"].includes(report.status)).length],
    ["Resolved", reports.filter(report => report.status === "Resolved").length],
    ["High Priority", reports.filter(report => report.priority === "High").length]
  ];

  document.getElementById("councilStatistics").innerHTML = statistics
    .map(stat => `
      <div class="stat-card">
        <small>${stat[0]}</small>
        <strong>${stat[1]}</strong>
      </div>
    `)
    .join("");

  document.getElementById("councilTable").innerHTML = reports
    .map(report => `
      <tr>
        <td><strong>${report.id}</strong><br>${report.type}</td>
        <td>${report.location}</td>
        <td>${badge(report.status)}</td>
        <td>
          <select data-priority="${report.id}">
            ${["Low", "Medium", "High"].map(priority =>
              `<option ${priority === report.priority ? "selected" : ""}>${priority}</option>`
            ).join("")}
          </select>
        </td>
        <td>
          <select data-contractor="${report.id}">
            <option value="">Not assigned</option>
            ${["Top End Road Repairs", "Territory Maintenance", "Darwin Civil Works"].map(contractor =>
              `<option ${contractor === report.contractor ? "selected" : ""}>${contractor}</option>`
            ).join("")}
          </select>
        </td>
        <td>
          <button class="button primary small-button review-button" data-id="${report.id}">
            ${report.status === "Submitted" ? "Verify" : "Save"}
          </button>
        </td>
      </tr>
    `)
    .join("");

  document.querySelectorAll(".review-button").forEach((button) => {
    button.addEventListener("click", () => {
      const reportId = button.dataset.id;
      const priority = document.querySelector(`[data-priority="${reportId}"]`).value;
      const contractor = document.querySelector(`[data-contractor="${reportId}"]`).value;

      const updatedReports = getReports().map((report) => {
        if (report.id !== reportId) {
          return report;
        }

        let newStatus = report.status;

        if (newStatus === "Submitted") {
          newStatus = "Verified";
        }

        if (contractor && !["In Progress", "Resolved"].includes(newStatus)) {
          newStatus = "Assigned";
        }

        return {
          ...report,
          priority: priority,
          contractor: contractor,
          status: newStatus
        };
      });

      saveReports(updatedReports);
      renderAllPages();
      showMessage(`${reportId} has been updated.`);
    });
  });
}

function renderContractorPage() {
  const authorised = roleSelect.value === "Contractor";
  const jobs = getReports().filter(report => report.contractor);

  document.getElementById("contractorAccess").classList.toggle("hidden", authorised);
  document.getElementById("contractorJobs").classList.toggle("hidden", !authorised);

  if (!authorised) {
    return;
  }

  const jobContainer = document.getElementById("contractorJobs");

  if (jobs.length === 0) {
    jobContainer.innerHTML = `<div class="empty-message">No jobs have been assigned.</div>`;
    return;
  }

  jobContainer.innerHTML = jobs
    .map(job => `
      <article class="card job-card">
        <div class="report-top">
          <h3>${job.id}: ${job.type}</h3>
          ${badge(job.status)}
        </div>
        <p><strong>Location:</strong> ${job.location}</p>
        <p><strong>Assigned to:</strong> ${job.contractor}</p>
        <p>${job.description}</p>
        <div class="job-controls">
          <select data-job="${job.id}">
            ${["Assigned", "In Progress", "Resolved"].map(status =>
              `<option ${status === job.status ? "selected" : ""}>${status}</option>`
            ).join("")}
          </select>
          <button class="button primary small-button update-job" data-id="${job.id}">Update</button>
        </div>
      </article>
    `)
    .join("");

  document.querySelectorAll(".update-job").forEach((button) => {
    button.addEventListener("click", () => {
      const reportId = button.dataset.id;
      const newStatus = document.querySelector(`[data-job="${reportId}"]`).value;

      const updatedReports = getReports().map((report) =>
        report.id === reportId ? { ...report, status: newStatus } : report
      );

      saveReports(updatedReports);
      renderAllPages();
      showMessage(`Repair status changed to ${newStatus}.`);
    });
  });
}

function renderAllPages() {
  renderHome();
  renderResidentReports();
  renderCouncilPage();
  renderContractorPage();
}

/* Navigation */
document.querySelectorAll("[data-target]").forEach((element) => {
  element.addEventListener("click", (event) => {
    event.preventDefault();
    showScreen(element.dataset.target);
  });
});

/* Mobile menu */
document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("navMenu").classList.toggle("open");
});

/* Role selection */
roleSelect.addEventListener("change", () => {
  renderAllPages();
  showMessage(`View changed to ${roleSelect.value}.`);
});

/* Status filter */
document.getElementById("statusFilter").addEventListener("change", renderResidentReports);

/* Submit new report */
document.getElementById("reportForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const photo = document.getElementById("photo").files[0];

  if (photo && !["image/jpeg", "image/png"].includes(photo.type)) {
    showMessage("Only JPG or PNG image files are accepted.");
    return;
  }

  const reports = getReports();
  const newId = `RPT-${1021 + reports.length}`;

  const newReport = {
    id: newId,
    type: document.getElementById("defectType").value,
    location: document.getElementById("location").value.trim(),
    description: document.getElementById("description").value.trim(),
    priority: "Not reviewed",
    status: "Submitted",
    contractor: "",
    date: new Date().toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric"
    })
  };

  reports.push(newReport);
  saveReports(reports);

  event.target.reset();
  renderAllPages();
  showScreen("reports");
  showMessage(`${newId} submitted successfully.`);
});

/* Reset demo data */
document.getElementById("resetButton").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  roleSelect.value = "Resident";
  renderAllPages();
  showScreen("home");
  showMessage("Sample data has been reset.");
});

renderAllPages();
