console.log("JS file connected!");

/* =============================
   TOAST NOTIFICATIONS
============================= */
let toastTimeout;

function showToast(message, type = "success") {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }

    toast.className = "toast " + type;
    toast.innerText = message;

    clearTimeout(toastTimeout);
    toast.classList.add("show");

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

/* =============================
   SIDEBAR TOGGLE
============================= */
const toggleBtn = document.getElementById("toggleBtn");

if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("collapsed");
        console.log("Sidebar toggled");
    });
}

/* =============================
   LOGIN REDIRECT
============================= */
const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {
    loginBtn.addEventListener("click", () => {
        console.log("Login clicked");
        window.location.href = "index.html";
    });
}

/* =============================
   ADD PHARMACIST FORM HANDLER
============================= */
const submitPharmacist = document.getElementById("submitPharmacist");

if (submitPharmacist) {
    submitPharmacist.addEventListener("click", async () => {

        const name = document.getElementById("pharmName").value;
        const id = document.getElementById("pharmID").value;
        const phone = document.getElementById("pharmPhone").value;
        const status = document.getElementById("pharmStatus").value;

        if (!name || !id || !phone) {
            showToast("Please fill all pharmacist fields", "error");
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/pharmacists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pharmacistId: id,
                    name: name,
                    phone: phone,
                    status: status || 'active'
                })
            });

            const result = await response.json();

            if (response.ok) {
                document.getElementById("pharmMessage").innerText =
                    `Pharmacist "${name}" (ID: ${id}) added successfully!`;
                showToast("Pharmacist added successfully!", "success");
                console.log("Pharmacist Added:", result.pharmacist);
                
                // Clear form
                document.getElementById("pharmName").value = '';
                document.getElementById("pharmID").value = '';
                document.getElementById("pharmPhone").value = '';
            } else {
                showToast(result.message || "Error adding pharmacist", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showToast("Failed to connect to server", "error");
        }
    });
}

/* =============================
   DASHBOARD CHARTS
============================= */
const verificationChart = document.getElementById("verificationChart");
const dailyChart = document.getElementById("dailyChart");

// BAR CHART
if (verificationChart) {
    new Chart(verificationChart, {
        type: "bar",
        data: {
            labels: ["Success", "Failed"],
            datasets: [
                {
                    label: "Success",
                    data: [110, 0],
                    backgroundColor: "#1e3a8a",
                    borderRadius: 8
                },
                {
                    label: "Failed",
                    data: [0, 10],
                    backgroundColor: "#ef4444",
                    borderRadius: 8
                }
            ]
        },
        options: {
            scales: { y: { beginAtZero: true } }
        }
    });
}

// LINE CHART
if (dailyChart) {
    new Chart(dailyChart, {
        type: "line",
        data: {
            labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            datasets: [{
                label: "Scans Per Day",
                data: [20, 18, 25, 30, 28, 15, 12],
                borderColor: "#1e3a8a",
                backgroundColor: "rgba(30,58,138,0.3)",
                tension: 0.3,
                fill: true
            }]
        }
    });
}

/* =============================
   DARK MODE
============================= */
const darkBtn = document.getElementById("darkModeBtn");

if (darkBtn) {
    if (localStorage.getItem("darkMode") === "enabled") {
        document.body.classList.add("dark");
    }

    darkBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");

        if (document.body.classList.contains("dark")) {
            localStorage.setItem("darkMode", "enabled");
        } else {
            localStorage.removeItem("darkMode");
        }
    });
}

/* =============================
   NOTIFICATION PANEL
============================= */
const notifyBtn = document.getElementById("notifyBtn");
const notifyPanel = document.getElementById("notifyPanel");

if (notifyBtn && notifyPanel) {
    notifyBtn.addEventListener("click", () => {
        notifyPanel.style.display =
            notifyPanel.style.display === "block" ? "none" : "block";
    });

    window.addEventListener("click", (e) => {
        if (e.target !== notifyBtn && !notifyPanel.contains(e.target)) {
            notifyPanel.style.display = "none";
        }
    });
}

/* =============================
   MODAL POPUP
============================= */
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.querySelector(".close-modal");

function openModal(title, message) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.innerText = title;
    modalBody.innerText = message;
    modal.style.display = "block";
}

if (closeModalBtn && modal) {
    closeModalBtn.onclick = () => {
        modal.style.display = "none";
    };

    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });
}

/* =============================
   SETTINGS SAVE HANDLER
============================= */
const saveSettings = document.getElementById("saveSettings");

if (saveSettings) {
    saveSettings.addEventListener("click", () => {
        const name = document.getElementById("profileName").value;
        const email = document.getElementById("profileEmail").value;
        const pwd = document.getElementById("newPassword").value;
        console.log("Settings Saved:", { name, email, pwd });
        showToast("Profile settings saved!", "success");
    });
}

/* =============================
   POLICY SAVE HANDLER
============================= */
const savePolicy = document.getElementById("savePolicy");

if (savePolicy) {
    savePolicy.addEventListener("click", () => {
        const tokenExpiry = document.getElementById("tokenExpiry").value;
        const maxFails = document.getElementById("maxFails").value;
        const network = document.getElementById("networkSelect").value;

        console.log("Policy Saved:", {
            tokenExpiry,
            maxFails,
            network
        });

        showToast("Verification policy saved!", "success");
    });
}

/* =============================
   TABLE SEARCH (LOCAL)
============================= */
function enableTableSearch(tableId, inputId) {
    const input = document.getElementById(inputId);
    const table = document.getElementById(tableId);

    if (!input || !table) return;

    const savedQuery = localStorage.getItem("globalSearchQuery");
    if (savedQuery) {
        input.value = savedQuery;
        localStorage.removeItem("globalSearchQuery");
    }

    const filterRows = () => {
        const filter = input.value.toLowerCase();
        const rows = table.getElementsByTagName("tr");

        for (let i = 1; i < rows.length; i++) {
            const rowText = rows[i].innerText.toLowerCase();
            rows[i].style.display = rowText.includes(filter) ? "" : "none";
        }
    };

    input.addEventListener("keyup", filterRows);

    if (input.value.trim() !== "") {
        filterRows();
    }
}

enableTableSearch("logsTable", "logsSearch");
enableTableSearch("inventoryTable", "inventorySearch");
enableTableSearch("pharmaTable", "pharmaSearch");
enableTableSearch("ledgerTable", "ledgerSearch");

/* =============================
   STATUS FILTER CHIPS
============================= */
function setupStatusFilter(tableId, filterContainerId, statusColumnIndex, type) {
    const container = document.getElementById(filterContainerId);
    const table = document.getElementById(tableId);
    if (!container || !table) return;

    const chips = container.querySelectorAll(".filter-chip");
    const rows = table.getElementsByTagName("tr");

    chips.forEach(chip => {
        chip.addEventListener("click", () => {
            chips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");

            const filter = chip.dataset.filter;

            for (let i = 1; i < rows.length; i++) {
                const cell = rows[i].getElementsByTagName("td")[statusColumnIndex];
                if (!cell) continue;
                const text = cell.innerText.toLowerCase();
                let match = true;

                if (filter === "all") {
                    match = true;
                } else if (type === "log" || type === "ledger") {
                    if (filter === "success") match = text.includes("success");
                    else if (filter === "failed") match = text.includes("fail");
                    else if (filter === "suspicious") match = text.includes("suspicious");
                } else if (type === "inventory") {
                    if (filter === "valid") match = text.includes("valid");
                    else if (filter === "expiring") match = text.includes("expiring");
                    else if (filter === "expired") match = text.includes("expired");
                } else if (type === "pharma") {
                    if (filter === "active") match = text.includes("active");
                    else if (filter === "blocked") match = text.includes("blocked");
                }

                rows[i].style.display = match ? "" : "none";
            }
        });
    });
}

setupStatusFilter("logsTable", "logsFilter", 3, "log");
setupStatusFilter("inventoryTable", "inventoryFilter", 4, "inventory");
setupStatusFilter("pharmaTable", "pharmaFilter", 2, "pharma");
setupStatusFilter("ledgerTable", "ledgerFilter", 5, "ledger");

/* =============================
   GLOBAL SEARCH (ACROSS PAGES)
============================= */
const globalSearch = document.getElementById("globalSearch");

function handleGlobalSearch() {
    if (!globalSearch) return;
    const q = globalSearch.value.trim().toLowerCase();
    if (!q) return;

    localStorage.setItem("globalSearchQuery", q);

    let target = "logs.html";

    if (q.startsWith("tx") || q.includes("log")) {
        target = "logs.html";
    } else if (
        q.includes("lev") || q.includes("dolo") ||
        q.includes("drug") || q.includes("batch")
    ) {
        target = "inventory.html";
    } else if (
        q.includes("pha") || q.includes("pharma") ||
        q.includes("raj") || q.includes("kavya") || q.includes("arjun")
    ) {
        target = "pharmacists.html";
    } else if (
        q.includes("hash") || q.includes("block") ||
        q.includes("ledger") || q.includes("tx")
    ) {
        target = "ledger.html";
    }

    window.location.href = target;
}

if (globalSearch) {
    globalSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            handleGlobalSearch();
        }
    });
}

/* =============================
   INVENTORY / TAGS: Fetch & Render
============================= */
async function fetchTagsAndRender() {
    const table = document.getElementById('inventoryTable');
    if (!table) return;

    try {
        if (!window.apiCall) return;
        const res = await window.apiCall('/getTags', 'GET');
        const tags = res.tags || [];

        // Remove all rows except the header
        while (table.rows.length > 1) table.deleteRow(1);

        const today = new Date();
        tags.forEach(tag => {
            const tr = table.insertRow(-1);
            const idCell = tr.insertCell(0);
            const nameCell = tr.insertCell(1);
            const batchCell = tr.insertCell(2);
            const expiryCell = tr.insertCell(3);
            const statusCell = tr.insertCell(4);

            idCell.textContent = tag.utid;
            nameCell.textContent = tag.batchId || '-';
            batchCell.textContent = tag.tamperHash ? tag.tamperHash.substring(0,12) + '...' : '-';
            const expiryDate = tag.expiry ? new Date(tag.expiry) : null;
            expiryCell.textContent = expiryDate ? expiryDate.toISOString().split('T')[0] : '-';

            let statusText = 'Unknown';
            let statusClass = '';

            if (expiryDate) {
                const diffDays = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                if (diffDays < 0) {
                    statusText = 'Expired';
                    statusClass = 'status-expired';
                } else if (diffDays <= 30) {
                    statusText = 'Expiring Soon';
                    statusClass = 'status-expiring';
                } else {
                    statusText = 'Valid';
                    statusClass = 'status-valid';
                }
            }

            statusCell.textContent = statusText;
            statusCell.className = statusClass;

            tr.addEventListener('click', () => {
                openModal(tag.utid, `Batch: ${tag.batchId}\nExpiry: ${expiryCell.textContent}`);
            });
        });
    } catch (err) {
        console.error('Failed to fetch tags', err);
    }
}

// Auto-run on pages that include inventory table
document.addEventListener('DOMContentLoaded', () => {
    // if tags were recently created elsewhere, refresh
    if (localStorage.getItem('tagsUpdated')) {
        fetchTagsAndRender();
        localStorage.removeItem('tagsUpdated');
    } else {
        // initial load
        fetchTagsAndRender();
    }
});

/* =============================
   API TEST PANEL (SHOW API OUTPUT ON PAGE)
============================= */
(function () {
    try {
        const apiTestBtn = document.getElementById('apiTestBtn');
        const apiResponsePanel = document.getElementById('apiResponsePanel');
        const apiResponseContent = document.getElementById('apiResponseContent');
        const closeApiPanel = document.getElementById('closeApiPanel');

        function showApiPanel() {
            if (!apiResponsePanel) return;
            apiResponsePanel.style.display = 'block';
        }

        function hideApiPanel() {
            if (!apiResponsePanel) return;
            apiResponsePanel.style.display = 'none';
        }

        function showApiResult(data, isError = false) {
            if (!apiResponseContent) return;
            try {
                const pretty = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
                apiResponseContent.textContent = pretty;
            } catch (e) {
                apiResponseContent.textContent = String(data);
            }

            if (apiResponsePanel) apiResponsePanel.style.borderColor = isError ? '#ef4444' : '#10b981';
            showApiPanel();
        }

        // expose for console usage
        window.showApiResult = showApiResult;
        window.showApiPanel = showApiPanel;

        if (closeApiPanel) {
            closeApiPanel.addEventListener('click', hideApiPanel);
        }

        if (apiTestBtn) {
            apiTestBtn.addEventListener('click', async () => {
                apiTestBtn.disabled = true;
                const originalText = apiTestBtn.innerText;
                apiTestBtn.innerText = 'Running...';

                const payload = {
                    batchId: 'WEB-TEST-' + Math.floor(Math.random() * 10000),
                    expiry: '2026-12-31'
                };

                try {
                    if (!window.apiCall || typeof window.apiCall !== 'function') {
                        throw new Error('apiCall is not available. Make sure config.js is loaded and backend is running.');
                    }

                    const res = await window.apiCall('/createTag', 'POST', payload);
                    // mark tags updated so other pages (inventory) can refresh
                    try { localStorage.setItem('tagsUpdated', Date.now().toString()); } catch (e) { /* ignore */ }
                    showApiResult(res, false);
                } catch (err) {
                    showApiResult(err?.message || String(err), true);
                } finally {
                    apiTestBtn.disabled = false;
                    apiTestBtn.innerText = originalText;
                }
            });
        }
    } catch (e) {
        try {
            // display error if panel exists
            const panel = document.getElementById('apiResponsePanel');
            const content = document.getElementById('apiResponseContent');
            if (panel && content) {
                content.textContent = 'Initialization error: ' + (e?.message || String(e));
                panel.style.display = 'block';
                panel.style.borderColor = '#ef4444';
            }
        } catch (_) {
            // ignore
        }
        console.error('API test init error', e);
    }
})();
