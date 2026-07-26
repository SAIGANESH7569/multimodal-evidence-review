const API = "http://localhost:8000";

let allResults = [];
let batchFile = null;

// ── Tab navigation ──────────────────────────────────────────────
function showTab(name) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
  document.getElementById("tab-" + name).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(l => {
    if (l.getAttribute("onclick")?.includes(name)) l.classList.add("active");
  });
  if (name === "dashboard") loadStats();
  if (name === "results") loadResults();
}

// ── Dashboard stats ─────────────────────────────────────────────
async function loadStats() {
  try {
    const res = await fetch(`${API}/api/stats`);
    const data = await res.json();
    if (data.error) { renderStatsFromCSV(); return; }

    document.getElementById("stat-total").textContent = data.total;
    document.getElementById("stat-supported").textContent = data.supported;
    document.getElementById("stat-contradicted").textContent = data.contradicted;
    document.getElementById("stat-pending").textContent = data.not_enough_information;
    document.getElementById("stat-flagged").textContent = data.flagged;

    renderBarChart("chart-object", data.by_object, ["#60a5fa","#34d399","#f87171","#fbbf24"]);
    renderBarChart("chart-severity", data.by_severity, ["#64748b","#60a5fa","#c084fc","#f87171","#94a3b8"]);
  } catch {
    renderStatsFromCSV();
  }
}

function renderBarChart(id, dataObj, colors) {
  const container = document.getElementById(id);
  container.innerHTML = "";
  const max = Math.max(...Object.values(dataObj), 1);
  Object.entries(dataObj).forEach(([label, count], i) => {
    const pct = (count / max * 100).toFixed(1);
    container.innerHTML += `
      <div class="bar-row">
        <div class="bar-label">${label}</div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%;background:${colors[i % colors.length]}"></div>
        </div>
        <div class="bar-count">${count}</div>
      </div>`;
  });
}

// Fallback: parse output.csv from output.csv if present in same folder
async function renderStatsFromCSV() {
  if (allResults.length === 0) return;
  const rows = allResults;
  const byObject = {}, bySeverity = {};
  rows.forEach(r => {
    byObject[r.claim_object] = (byObject[r.claim_object] || 0) + 1;
    bySeverity[r.severity] = (bySeverity[r.severity] || 0) + 1;
  });
  document.getElementById("stat-total").textContent = rows.length;
  document.getElementById("stat-supported").textContent = rows.filter(r => r.claim_status === "supported").length;
  document.getElementById("stat-contradicted").textContent = rows.filter(r => r.claim_status === "contradicted").length;
  document.getElementById("stat-pending").textContent = rows.filter(r => r.claim_status === "not_enough_information").length;
  document.getElementById("stat-flagged").textContent = rows.filter(r => r.risk_flags && r.risk_flags !== "none").length;
  renderBarChart("chart-object", byObject, ["#60a5fa","#34d399","#f87171"]);
  renderBarChart("chart-severity", bySeverity, ["#64748b","#60a5fa","#c084fc","#f87171","#94a3b8"]);
}

// ── Single claim analysis ────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const imgInput = document.getElementById("inp-image");
  if (imgInput) {
    imgInput.addEventListener("change", () => {
      const file = imgInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        document.getElementById("img-preview").innerHTML =
          `<img src="${e.target.result}" alt="preview"/>`;
      };
      reader.readAsDataURL(file);
    });
  }
  loadStats();
});

async function analyzeClaim() {
  const userId = document.getElementById("inp-userid").value.trim();
  const claimObject = document.getElementById("inp-object").value;
  const userClaim = document.getElementById("inp-claim").value.trim();
  const imageFile = document.getElementById("inp-image").files[0];

  if (!userId || !userClaim) {
    alert("Please fill in User ID and Claim Conversation.");
    return;
  }

  const loading = document.getElementById("analyze-loading");
  const resultDiv = document.getElementById("analyze-result");
  loading.classList.remove("hidden");
  resultDiv.innerHTML = "";

  const formData = new FormData();
  formData.append("user_id", userId);
  formData.append("claim_object", claimObject);
  formData.append("user_claim", userClaim);
  if (imageFile) formData.append("image", imageFile);

  try {
    const res = await fetch(`${API}/api/analyze`, { method: "POST", body: formData });
    const data = await res.json();
    loading.classList.add("hidden");
    resultDiv.innerHTML = renderResultCard(data);
  } catch (err) {
    loading.classList.add("hidden");
    resultDiv.innerHTML = `<div class="result-card" style="border-color:#f87171">
      <p style="color:#f87171">⚠️ Backend not running. Start it with: <code>cd backend && uvicorn app:app --reload</code></p>
      <p style="color:#64748b;margin-top:8px;font-size:13px">Make sure ANTHROPIC_API_KEY is set.</p>
    </div>`;
  }
}

function renderResultCard(data) {
  const status = data.claim_status || "unknown";
  const severity = data.severity || "unknown";
  return `
    <div class="result-card">
      <h3>Analysis Result</h3>
      <div class="result-grid">
        <div class="result-field">
          <span class="key">Claim Status</span>
          <span class="val"><span class="badge badge-${status}">${status.replace(/_/g," ")}</span></span>
        </div>
        <div class="result-field">
          <span class="key">Severity</span>
          <span class="val"><span class="badge badge-${severity}">${severity}</span></span>
        </div>
        <div class="result-field">
          <span class="key">Issue Type</span>
          <span class="val">${data.issue_type || "—"}</span>
        </div>
        <div class="result-field">
          <span class="key">Object Part</span>
          <span class="val">${data.object_part || "—"}</span>
        </div>
        <div class="result-field">
          <span class="key">Evidence Standard Met</span>
          <span class="val">${data.evidence_standard_met || "—"}</span>
        </div>
        <div class="result-field">
          <span class="key">Valid Image</span>
          <span class="val">${data.valid_image || "—"}</span>
        </div>
        <div class="result-field" style="grid-column:1/-1">
          <span class="key">Risk Flags</span>
          <span class="val" style="color:#fb923c">${data.risk_flags || "none"}</span>
        </div>
        <div class="result-field" style="grid-column:1/-1">
          <span class="key">Justification</span>
          <span class="val" style="font-weight:400;color:#94a3b8">${data.claim_status_justification || "—"}</span>
        </div>
        <div class="result-field" style="grid-column:1/-1">
          <span class="key">Evidence Reason</span>
          <span class="val" style="font-weight:400;color:#94a3b8">${data.evidence_standard_met_reason || "—"}</span>
        </div>
        <div class="result-field">
          <span class="key">Supporting Images</span>
          <span class="val">${data.supporting_image_ids || "none"}</span>
        </div>
      </div>
    </div>`;
}

// ── Batch upload ─────────────────────────────────────────────────
function handleFileSelect(input) {
  batchFile = input.files[0];
  if (!batchFile) return;
  const info = document.getElementById("batch-info");
  info.innerHTML = `<p style="color:#34d399;margin-bottom:12px">✅ File selected: <strong>${batchFile.name}</strong></p>`;
  info.classList.remove("hidden");
  document.getElementById("batch-btn").classList.remove("hidden");
}

async function runBatch() {
  if (!batchFile) return;
  const loading = document.getElementById("batch-loading");
  const resultDiv = document.getElementById("batch-result");
  loading.classList.remove("hidden");
  resultDiv.innerHTML = "";

  const formData = new FormData();
  formData.append("file", batchFile);

  try {
    const res = await fetch(`${API}/api/batch`, { method: "POST", body: formData });
    const data = await res.json();
    loading.classList.add("hidden");
    allResults = data.results;
    resultDiv.innerHTML = `
      <div class="result-card" style="border-color:#34d399">
        <p style="color:#34d399">✅ Processed <strong>${data.total}</strong> claims successfully!</p>
        <p style="margin-top:8px;color:#64748b;font-size:13px">Go to Results tab to view them.</p>
      </div>`;
  } catch {
    loading.classList.add("hidden");
    resultDiv.innerHTML = `<div class="result-card" style="border-color:#f87171">
      <p style="color:#f87171">⚠️ Backend not running. Start it with: <code>cd backend && uvicorn app:app --reload</code></p>
    </div>`;
  }
}

// ── Results table ────────────────────────────────────────────────
async function loadResults() {
  if (allResults.length > 0) { renderTable(allResults); return; }
  // Try loading from output.csv via backend
  try {
    const res = await fetch(`${API}/api/stats`);
    // Results need to be fetched separately if available
    renderTable([]);
  } catch {
    renderTable([]);
  }
}

function renderTable(rows) {
  const tbody = document.getElementById("results-body");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:32px">
      No results yet. Run batch analysis or load output.csv.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${r.user_id || "—"}</td>
      <td>${r.claim_object || "—"}</td>
      <td>${r.issue_type || "—"}</td>
      <td>${r.object_part || "—"}</td>
      <td><span class="badge badge-${r.claim_status}">${(r.claim_status||"").replace(/_/g," ")}</span></td>
      <td><span class="badge badge-${r.severity}">${r.severity || "—"}</span></td>
      <td style="color:${r.risk_flags && r.risk_flags !== 'none' ? '#fb923c' : '#64748b'};font-size:12px">${r.risk_flags || "none"}</td>
      <td>${r.valid_image === "true" ? "✅" : r.valid_image === "false" ? "❌" : "—"}</td>
    </tr>`).join("");
}

function filterTable() {
  const search = document.getElementById("search-box").value.toLowerCase();
  const status = document.getElementById("filter-status").value;
  const obj = document.getElementById("filter-object").value;

  const filtered = allResults.filter(r => {
    const matchSearch = !search ||
      (r.user_id||"").toLowerCase().includes(search) ||
      (r.claim_status||"").toLowerCase().includes(search);
    const matchStatus = !status || r.claim_status === status;
    const matchObj = !obj || r.claim_object === obj;
    return matchSearch && matchStatus && matchObj;
  });
  renderTable(filtered);
}
