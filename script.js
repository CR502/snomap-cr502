// =====================
// USERS & ROLE
// =====================
const users = {
  admin:  { pass: "admin123",  role: "admin" },
  dokter: { pass: "dokter123", role: "dokter" },
  perawat:{ pass: "perawat123",role: "perawat" }
};

// =====================
// DOM refs (AMAN)
// =====================
const el = (id) => document.getElementById(id);

const loginPage = el("loginPage");
const header = el("header");

const usernameInput = el("username");
const passwordInput = el("password");

const rj = el("rj");
const ri = el("ri");
const igd = el("igd");

const grafikCanvas = el("grafik");

const nama = el("nama");
const layanan = el("layanan");

const pilihPasien = el("pilihPasien");
const keluhan = el("keluhan");
const diagnosis = el("diagnosis");
const diagList = el("diagList");
const tindakan = el("tindakan");
const obat = el("obat");

const resumePasien = el("resumePasien");
const hasilResume = el("hasilResume");

let chartInstance = null;

// =====================
// DATA
// =====================
let pasien = JSON.parse(localStorage.getItem("pasien") || "[]");

// =====================
// LOGIN / LOGOUT
// =====================
function login() {
  const u = usernameInput.value.trim();
  const p = passwordInput.value;

  if (users[u] && users[u].pass === p) {
    localStorage.setItem("role", users[u].role);

    loginPage.classList.add("hidden");
    header.classList.remove("hidden");

    applyRole(users[u].role);
    showPage("dashboard");
    updateDashboard();
  } else {
    alert("Login gagal. Cek username/password.");
  }
}

function logout() {
  localStorage.clear();
  location.reload();
}

// =====================
// ROLE BASED NAV
// =====================
function applyRole(role) {
  const navButtons = document.querySelectorAll("nav button[data-page]");
  navButtons.forEach(b => b.style.display = "none");

  const show = (pageId) => {
    document.querySelector(`nav button[data-page="${pageId}"]`).style.display = "inline-block";
  };

  show("dashboard");
  if (role !== "dokter") show("daftar");
  if (role === "dokter") show("pasien");
  if (role !== "perawat") show("resume");
}

// =====================
// PAGE ROUTER
// =====================
function showPage(id) {
  const role = localStorage.getItem("role");

  const akses = {
    dashboard: ["admin", "dokter", "perawat"],
    daftar: ["admin", "perawat"],
    pasien: ["dokter"],
    resume: ["admin", "dokter"]
  };

  if (!akses[id]?.includes(role)) {
    alert("Akses ditolak.");
    return;
  }

  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  el(id).classList.remove("hidden");

  if (id === "pasien") loadPasien();
  if (id === "resume") loadResume();
}

// =====================
// PENDAFTARAN
// =====================
function simpanPasien() {
  const nm = nama.value.trim();
  if (!nm) return alert("Nama pasien wajib diisi.");

  pasien.push({
    nama: nm,
    layanan: layanan.value,
    dokter: {} // isi dari halaman dokter
  });

  localStorage.setItem("pasien", JSON.stringify(pasien));
  alert("Pasien tersimpan.");

  // bersihkan input minimal
  nama.value = "";

  updateDashboard();
}

// =====================
// DASHBOARD
// =====================
function updateDashboard() {
  rj.innerText = pasien.filter(p => p.layanan === "Rawat Jalan").length;
  ri.innerText = pasien.filter(p => p.layanan === "Rawat Inap").length;
  igd.innerText = pasien.filter(p => p.layanan === "IGD").length;

  // contoh data dummy grafik
  const dataGrafik = [4, 7, 6, 10];

  if (!chartInstance) {
    chartInstance = new Chart(grafikCanvas, {
      type: "line",
      data: {
        labels: ["M1", "M2", "M3", "M4"],
        datasets: [{
          label: "Jumlah Pasien",
          data: dataGrafik
        }]
      }
    });
  } else {
    chartInstance.data.datasets[0].data = dataGrafik;
    chartInstance.update();
  }
}

// =====================
// SNOMED MOCK (DEMO)
// =====================
const snomed = [
  { term: "Demam",      code: "386661006" },
  { term: "Batuk",      code: "49727002" },
  { term: "Influenza",  code: "6142004"   },
  { term: "Hipertensi", code: "38341003"  }
];

// AUTOCOMPLETE DIAGNOSIS
diagnosis.addEventListener("input", () => {
  diagList.innerHTML = "";
  const q = diagnosis.value.toLowerCase().trim();
  if (!q) return;

  snomed
    .filter(s => s.term.toLowerCase().includes(q))
    .forEach(s => {
      const d = document.createElement("div");
      d.innerText = `${s.term} (${s.code})`;
      d.onclick = () => {
        diagnosis.value = s.term;
        diagnosis.dataset.code = s.code;
        diagList.innerHTML = "";
      };
      diagList.appendChild(d);
    });
});

// =====================
// DOKTER
// =====================
function loadPasien() {
  pilihPasien.innerHTML = "";
  pasien.forEach((p, i) => {
    pilihPasien.innerHTML += `<option value="${i}">${p.nama}</option>`;
  });
}

function simpanDokter() {
  if (pasien.length === 0) return alert("Belum ada pasien. Silakan pendaftaran dulu.");

  const idx = Number(pilihPasien.value);
  const p = pasien[idx];

  p.dokter = {
    keluhan: keluhan.value.trim(),
    diagnosis: diagnosis.value.trim(),
    diagnosisKode: diagnosis.dataset.code || "UNKNOWN",
    tindakan: tindakan.value.trim(),
    obat: obat.value.trim()
  };

  localStorage.setItem("pasien", JSON.stringify(pasien));
  alert("Data medis tersimpan.");

  // optional: bersihkan input
  keluhan.value = "";
  diagnosis.value = "";
  delete diagnosis.dataset.code;
  tindakan.value = "";
  obat.value = "";
}

// =====================
// RESUME
// =====================
function loadResume() {
  resumePasien.innerHTML = "";
  pasien.forEach((p, i) => {
    resumePasien.innerHTML += `<option value="${i}">${p.nama}</option>`;
  });
  // auto tampilkan jika ada
  if (pasien.length > 0) tampilResume();
}

function tampilResume() {
  if (pasien.length === 0) {
    hasilResume.innerHTML = "<p>Belum ada data pasien.</p>";
    return;
  }

  const p = pasien[Number(resumePasien.value)];
  const d = p.dokter || {};

  hasilResume.innerHTML = `
    <p><b>Nama:</b> ${p.nama}</p>
    <p><b>Layanan:</b> ${p.layanan}</p>
    <hr/>
    <p><b>Keluhan:</b> ${d.keluhan || "-"}</p>
    <p><b>Diagnosis:</b> ${d.diagnosis || "-"}</p>
    <p><b>SNOMED:</b> ${d.diagnosisKode || "-"}</p>
    <p><b>Tindakan:</b> ${d.tindakan || "-"}</p>
    <p><b>Obat:</b> ${d.obat || "-"}</p>
  `;
}

// =====================
// EVENT BINDING
// =====================
document.getElementById("btnLogin").addEventListener("click", login);
document.getElementById("btnLogout").addEventListener("click", logout);
document.getElementById("btnSimpanPasien").addEventListener("click", simpanPasien);
document.getElementById("btnSimpanDokter").addEventListener("click", simpanDokter);
resumePasien.addEventListener("change", tampilResume);

// NAV BUTTONS
document.querySelectorAll("nav button[data-page]").forEach(btn => {
  btn.addEventListener("click", () => showPage(btn.dataset.page));
});

// AUTO LOGIN STATE (kalau role sudah ada)
(function init() {
  const role = localStorage.getItem("role");
  if (role) {
    loginPage.classList.add("hidden");
    header.classList.remove("hidden");
    applyRole(role);
    showPage("dashboard");
    updateDashboard();
  }
})();