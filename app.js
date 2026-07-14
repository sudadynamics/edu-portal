// Education Institution Portal - Main Application Logic

// Local State
const state = {
  db: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA)), // deep copy of initial mock db
  currentSchool: null,
  currentRole: null,
  currentUser: null,
  currentView: "dashboard",
  activeChatUserId: null,
  theme: "light",
  notifications: [
    { id: 1, title: "Sisteme Giriş Başarılı", desc: "Hoş geldiniz! Portali kullanmaya başlayabilirsiniz.", type: "success", time: "Az önce" }
  ]
};

// Initialize Application on Page Load
window.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderSchoolSelection();
  setupMessagingListener();
});

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  state.theme = savedTheme;
  document.documentElement.setAttribute("data-theme", savedTheme);
  const checkbox = document.getElementById("theme-checkbox");
  if (checkbox) {
    checkbox.checked = savedTheme === "dark";
  }
}

function toggleTheme(checkbox) {
  const newTheme = checkbox.checked ? "dark" : "light";
  state.theme = newTheme;
  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  showToast("Tema Değiştirildi", `${newTheme === "dark" ? "Karanlık" : "Aydınlık"} temaya geçiş yapıldı.`, "info");
}

// Step & View Routing
function goToStep(step) {
  // Hide all steps
  document.getElementById("step-institution").style.display = "none";
  document.getElementById("step-role").style.display = "none";
  document.getElementById("step-login").style.display = "none";

  if (step === "institution") {
    document.getElementById("step-institution").style.display = "block";
  } else if (step === "role") {
    document.getElementById("selected-inst-title").textContent = state.currentSchool.name;
    document.getElementById("step-role").style.display = "block";
  } else if (step === "login") {
    // Customize login page based on role
    const roleNames = { manager: "Müdür / Yönetici", teacher: "Öğretmen", parent: "Veli" };
    document.getElementById("login-title").textContent = `${roleNames[state.currentRole]} Girişi`;
    document.getElementById("login-subtitle").textContent = `${state.currentSchool.name} portalına erişim sağlayın.`;
    
    // Clear inputs
    document.getElementById("login-username").value = "";
    document.getElementById("login-password").value = "";
    
    // Generate demo login credentials buttons
    renderDemoHelperButtons();
    
    document.getElementById("step-login").style.display = "block";
  }
}

// Render Institution Cards
function renderSchoolSelection() {
  const instList = document.getElementById("institution-list");
  instList.innerHTML = "";

  state.db.institutions.forEach(inst => {
    const card = document.createElement("div");
    card.className = "inst-item";
    card.onclick = () => selectInstitution(inst);
    
    // Generate first character for logo
    const initial = inst.name.charAt(0);
    
    card.innerHTML = `
      <div class="inst-icon-box" style="background: ${inst.logoColor}">${initial}</div>
      <div class="role-title">${inst.name}</div>
      <div class="inst-badge">${inst.type}</div>
      <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.75rem; text-align: center;">
        ${inst.address}
      </div>
    `;
    instList.appendChild(card);
  });
}

function selectInstitution(inst) {
  state.currentSchool = inst;
  goToStep("role");
}

function selectRole(role) {
  state.currentRole = role;
  goToStep("login");
}

// Generate Helper buttons for Demo presentation
function renderDemoHelperButtons() {
  const container = document.getElementById("demo-buttons");
  container.innerHTML = "";
  
  let targetAccounts = [];
  
  if (state.currentRole === "manager") {
    // Find managers of the selected institution
    targetAccounts = state.db.users.managers.filter(u => u.institutionId === state.currentSchool.id);
  } else if (state.currentRole === "teacher") {
    // Find teachers of the selected institution
    targetAccounts = state.db.users.teachers.filter(u => u.institutionId === state.currentSchool.id);
  } else if (state.currentRole === "parent") {
    // Find parents of the selected institution
    targetAccounts = state.db.users.parents.filter(u => u.institutionId === state.currentSchool.id);
  }

  if (targetAccounts.length === 0) {
    // Add default test accounts if institution specific not found
    if (state.currentRole === "manager") {
      targetAccounts.push({ name: "Demo Müdür", username: "mudur", password: "123" });
    } else if (state.currentRole === "teacher") {
      targetAccounts.push({ name: "Demo Öğretmen", username: "ogretmen", password: "123" });
    } else if (state.currentRole === "parent") {
      targetAccounts.push({ name: "Demo Veli", username: "veli", password: "123" });
    }
  }

  targetAccounts.forEach(acc => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-demo";
    btn.onclick = () => {
      document.getElementById("login-username").value = acc.username;
      document.getElementById("login-password").value = acc.password;
      // Auto submit login
      document.getElementById("login-form").dispatchEvent(new Event("submit"));
    };
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
      ${acc.name} (${acc.username})
    `;
    container.appendChild(btn);
  });
}

// Login Process
function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById("login-username").value.trim();
  const pass = document.getElementById("login-password").value;

  let foundUser = null;
  
  if (state.currentRole === "manager") {
    foundUser = state.db.users.managers.find(u => u.username === username && u.password === pass);
  } else if (state.currentRole === "teacher") {
    foundUser = state.db.users.teachers.find(u => u.username === username && u.password === pass);
  } else if (state.currentRole === "parent") {
    foundUser = state.db.users.parents.find(u => u.username === username && u.password === pass);
  }

  if (foundUser) {
    state.currentUser = foundUser;
    
    // Switch to Dashboard App screen
    document.getElementById("landing-screen").style.display = "none";
    document.getElementById("app-screen").style.display = "flex";
    
    // Setup Sidebar and Profile Info
    document.getElementById("sidebar-user-avatar").src = foundUser.avatar;
    document.getElementById("sidebar-user-name").textContent = foundUser.name;
    
    const roleLabels = { manager: "Kurum Müdürü", teacher: `${foundUser.subject || "Branş"} Öğretmeni`, parent: "Veli" };
    document.getElementById("sidebar-user-role").textContent = roleLabels[foundUser.role];
    
    // Set active institution indicator color
    document.getElementById("inst-indicator").style.backgroundColor = state.currentSchool.logoColor;
    
    // Build Sidebar Menu according to role permissions
    buildSidebarMenu();
    
    // Load default view
    switchView("dashboard");
    
    showToast("Hoş Geldiniz", `Başarıyla giriş yaptınız, sayın ${foundUser.name}`, "success");
    addNotification("Giriş Yapıldı", `${foundUser.name} sisteme giriş sağladı.`, "success");
  } else {
    showToast("Giriş Başarısız", "Kullanıcı adı veya şifre hatalı!", "warning");
  }
}

// Log Out Handler
function handleLogout() {
  state.currentUser = null;
  state.currentSchool = null;
  state.currentRole = null;
  
  document.getElementById("app-screen").style.display = "none";
  document.getElementById("landing-screen").style.display = "flex";
  
  goToStep("institution");
  showToast("Çıkış Yapıldı", "Oturum başarıyla sonlandırıldı.", "info");
}

// Build Dynamic Sidebar Menu based on logged in user's permissions
function buildSidebarMenu() {
  const menuList = document.getElementById("sidebar-menu-list");
  menuList.innerHTML = "";
  
  const role = state.currentUser.role;
  let items = [];
  
  if (role === "manager") {
    items = [
      { id: "dashboard", label: "Genel Durum", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>` },
      { id: "users", label: "Kullanıcı Yönetimi", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>` },
      { id: "syllabus", label: "Ders Programları", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` },
      { id: "finance", label: "Gelir-Gider Takibi", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>` },
      { id: "announcements", label: "Duyuru Gönder", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></svg>` },
      { id: "feedback", label: "Öneri / Şikayet", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>` }
    ];
  } else if (role === "teacher") {
    items = [
      { id: "dashboard", label: "Ders Programım", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` },
      { id: "attendance", label: "Yoklama Alma", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>` },
      { id: "exams", label: "Sınav Not Girişi", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>` },
      { id: "homeworks", label: "Ödev Paylaşımı", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>` },
      { id: "messages", label: "Veli Mesajlaşma", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>` },
      { id: "teacher_reports", label: "Rapor Gönder", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>` }
    ];
  } else if (role === "parent") {
    items = [
      { id: "dashboard", label: "Öğrenci Durumu", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>` },
      { id: "progress", label: "Sınav Gelişimi", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"></path><path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"></path></svg>` },
      { id: "parent_attendance", label: "Devamsızlık Takvimi", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` },
      { id: "parent_homeworks", label: "Ödev Kontrolü", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>` },
      { id: "payments", label: "Taksit ve Ödeme", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>` },
      { id: "appointments", label: "Randevu Al", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` }
    ];
  }

  // Common items appended to the bottom
  items.push(
    { id: "messages", label: "Mesajlaşma Kutusu", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>` },
    { id: "calendar", label: "Kurum Takvimi", icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` }
  );

  items.forEach(item => {
    // Prevent duplicate entries for messaging since we might add it in specific places
    if (role === "teacher" && item.id === "messages") {
      // already added above as "Veli Mesajlaşma"
      return;
    }
    const li = document.createElement("li");
    li.className = `menu-item ${item.id === "dashboard" ? "active" : ""}`;
    li.id = `menu-lnk-${item.id}`;
    li.innerHTML = `
      <a onclick="switchView('${item.id}')">
        ${item.icon}
        <span class="menu-item-text">${item.label}</span>
      </a>
    `;
    menuList.appendChild(li);
  });
}

// Switch Views inside Panel viewport
function switchView(viewName) {
  state.currentView = viewName;
  
  // Update sidebar active class
  document.querySelectorAll(".sidebar-menu .menu-item").forEach(el => el.classList.remove("active"));
  const activeLnk = document.getElementById(`menu-lnk-${viewName}`);
  if (activeLnk) activeLnk.classList.add("active");
  
  // Set page header title
  const pageTitles = {
    dashboard: "Genel Durum / Panel",
    users: "Kullanıcı Yönetimi",
    syllabus: "Ders Programı İşlemleri",
    finance: "Mali Takip / Gelir-Gider",
    announcements: "Duyuru ve Bilgilendirme",
    feedback: "Veli & Öğretmen Geri Bildirimleri",
    attendance: "Ders Yoklama Formu",
    exams: "Deneme Sınavı Girişleri",
    homeworks: "Ödev Tanımlama & Kaynaklar",
    teacher_reports: "Müdürlüğe Rapor Sunma",
    progress: "Deneme Başarı Analizi",
    parent_attendance: "Öğrenci Devamsızlık Takvimi",
    parent_homeworks: "Ödev Teslim Durumu",
    payments: "Mali Taksitler & Online Ödeme",
    appointments: "Öğretmen Görüşme Randevuları",
    messages: "İletişim / Sohbet Kutusu",
    calendar: "Kurumsal Etkinlik Takvimi"
  };
  document.getElementById("current-page-title").textContent = pageTitles[viewName] || "Yönetim Paneli";

  // Render content based on role and view
  const viewport = document.getElementById("panel-viewport");
  viewport.innerHTML = "";
  
  const role = state.currentUser.role;
  
  if (role === "manager") {
    renderManagerViews(viewName, viewport);
  } else if (role === "teacher") {
    renderTeacherViews(viewName, viewport);
  } else if (role === "parent") {
    renderParentViews(viewName, viewport);
  }
}

// ==========================================
// 🏢 MANAGER (MÜDÜR) VIEWS RENDERING
// ==========================================
function renderManagerViews(viewName, container) {
  if (viewName === "dashboard") {
    // Calculate statistics
    const totalTeachers = state.db.users.teachers.length;
    const totalStudents = state.db.students.length;
    const totalParents = state.db.users.parents.length;
    
    // Average attendance
    const instStudents = state.db.students.filter(s => s.institutionId === state.currentSchool.id);
    let totalAbsent = 0;
    instStudents.forEach(s => totalAbsent += s.attendance.length);
    const avgAttendance = 96.4; // Sample realistic stat
    
    // Financial calculation
    let totalPaid = 0;
    let totalRemaining = 0;
    state.db.users.parents.forEach(p => {
      totalPaid += p.paymentPlan.paid;
      totalRemaining += p.paymentPlan.remaining;
    });

    container.innerHTML = `
      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Toplam Öğrenci</h5>
            <h3>${totalStudents}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(99, 102, 241, 0.1); color: var(--primary);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Toplam Öğretmen</h5>
            <h3>${totalTeachers}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(168, 85, 247, 0.1); color: #a855f7;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Katılım Oranı</h5>
            <h3>%${avgAttendance}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Tahsil Edilen</h5>
            <h3>${formatCurrency(totalPaid)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(14, 165, 233, 0.1); color: var(--info);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
        </div>
      </div>

      <div class="dashboard-row">
        <!-- Success Graph Card -->
        <div class="panel-card">
          <div class="panel-card-title">
            <span>Sınıf Bazlı Başarı Ortalamaları (TYT Netleri)</span>
            <span style="font-size: 0.8rem; font-weight: normal; color: var(--text-muted);">Haziran 2026 Denemesi</span>
          </div>
          
          <div class="chart-container">
            <div class="chart-bar-wrapper">
              <div class="chart-bar" style="height: 75%;" title="12-A sınıfı ortalaması 94 net">
                <span class="chart-bar-tooltip">94.8 Net</span>
              </div>
              <div class="chart-label">12-A Sınıfı</div>
            </div>
            <div class="chart-bar-wrapper">
              <div class="chart-bar" style="height: 62%;" title="12-B sınıfı ortalaması 82 net">
                <span class="chart-bar-tooltip">82.3 Net</span>
              </div>
              <div class="chart-label">12-B Sınıfı</div>
            </div>
            <div class="chart-bar-wrapper">
              <div class="chart-bar" style="height: 55%;" title="11-A sınıfı ortalaması 68 net">
                <span class="chart-bar-tooltip">68.5 Net</span>
              </div>
              <div class="chart-label">11-A Sınıfı</div>
            </div>
            <div class="chart-bar-wrapper">
              <div class="chart-bar" style="height: 40%;" title="11-B sınıfı ortalaması 52 net">
                <span class="chart-bar-tooltip">52.1 Net</span>
              </div>
              <div class="chart-label">11-B Sınıfı</div>
            </div>
          </div>
        </div>

        <!-- Devamsızlık List -->
        <div class="panel-card">
          <div class="panel-card-title">Canlı Devamsızlık Takip</div>
          <div class="table-responsive">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Öğrenci</th>
                  <th>Sınıf</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Ali Kaya</td>
                  <td>12-A</td>
                  <td><span class="badge-status danger">Gelmedi</span></td>
                </tr>
                <tr>
                  <td>Ece Bulut</td>
                  <td>12-A</td>
                  <td><span class="badge-status success">Derste</span></td>
                </tr>
                <tr>
                  <td>Can Demir</td>
                  <td>12-B</td>
                  <td><span class="badge-status warning">Geç Kaldı</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="dashboard-row-equal">
        <!-- Son Duyurular -->
        <div class="panel-card">
          <div class="panel-card-title">
            <span>Yayındaki Kurum Duyuruları</span>
            <button class="btn-icon" style="width:auto; padding:0 10px; font-size:0.8rem; height:28px;" onclick="switchView('announcements')">+ Yeni Duyuru</button>
          </div>
          <div id="dashboard-announcements-list">
            <!-- Duyurular buraya render edilecek -->
          </div>
        </div>
        
        <!-- Gelir Gider Özeti -->
        <div class="panel-card">
          <div class="panel-card-title">Gelir - Gider Son İşlemler</div>
          <div class="table-responsive">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>İşlem</th>
                  <th>Kategori</th>
                  <th>Tutar</th>
                </tr>
              </thead>
              <tbody id="dashboard-finance-summary">
                <!-- Finans özet satırları -->
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    renderDashboardAnnouncements();
    renderDashboardFinance();
  }
  
  else if (viewName === "users") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">
          <span>Yeni Kullanıcı Tanımlama (Öğrenci / Öğretmen / Veli)</span>
        </div>
        
        <form id="create-user-form" onsubmit="handleCreateUser(event)" class="card-form">
          <div class="form-group">
            <label class="form-label">Kullanıcı Rolü</label>
            <select id="new-user-role" class="form-control" onchange="toggleUserFormFields(this.value)" required>
              <option value="student">Öğrenci</option>
              <option value="teacher">Öğretmen</option>
              <option value="parent">Veli</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Adı Soyadı</label>
            <input type="text" id="new-user-name" class="form-control" placeholder="Örn: Mehmet Can" required>
          </div>
          <div class="form-group" id="field-username">
            <label class="form-label">Kullanıcı Adı (Giriş için)</label>
            <input type="text" id="new-user-uname" class="form-control" placeholder="Örn: mehmet12" required>
          </div>
          <div class="form-group" id="field-class">
            <label class="form-label">Sınıf</label>
            <select id="new-user-class" class="form-control">
              <option value="12-A">12-A</option>
              <option value="12-B">12-B</option>
              <option value="11-A">11-A</option>
            </select>
          </div>
          <div class="form-group" id="field-subject" style="display:none;">
            <label class="form-label">Branş</label>
            <input type="text" id="new-user-subject" class="form-control" placeholder="Örn: Matematik">
          </div>
          <div class="form-group" id="field-student" style="display:none;">
            <label class="form-label">Öğrencisi</label>
            <select id="new-user-parent-student" class="form-control">
              <!-- Öğrenci listesinden dolacak -->
            </select>
          </div>
          <div style="grid-column: 1 / -1; text-align: right;">
            <button type="submit" class="btn-primary" style="width: auto; padding: 0.75rem 2rem; margin: 0;">Hesap Oluştur</button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Aktif Öğrenci Listesi</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Öğrenci Adı</th>
                <th>Sınıf</th>
                <th>Veli Adı</th>
                <th>Yoklama Oranı</th>
              </tr>
            </thead>
            <tbody id="mgr-student-table-body">
              <!-- JS ile dolacak -->
            </tbody>
          </table>
        </div>
      </div>
    `;
    
    // Fill student dropdown for parents and render list
    populateStudentDropdown();
    renderMgrStudentList();
  }

  else if (viewName === "syllabus") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Sınıf Ders Programı Onay & Düzenleme</div>
        <div style="margin-bottom: 1.5rem; display: flex; gap: 1rem;">
          <select class="form-control" style="max-width: 200px;" id="syllabus-class-selector" onchange="renderClassSyllabus(this.value)">
            <option value="12-A">12-A Sınıfı</option>
            <option value="12-B">12-B Sınıfı</option>
            <option value="11-A">11-A Sınıfı</option>
          </select>
          <button class="btn-primary" style="width:auto; margin:0;" onclick="openAddSyllabusModal()">+ Ders Saati Ekle</button>
        </div>
        
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Gün</th>
                <th>Saat Aralığı</th>
                <th>Ders</th>
                <th>Öğretmen</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody id="class-syllabus-body">
              <!-- Program yüklenecek -->
            </tbody>
          </table>
        </div>
      </div>
    `;
    renderClassSyllabus("12-A");
  }

  else if (viewName === "finance") {
    let incomeSum = 0;
    let expenseSum = 0;
    state.db.financials.income.forEach(i => incomeSum += i.amount);
    state.db.financials.expense.forEach(e => expenseSum += e.amount);

    container.innerHTML = `
      <div class="stats-grid">
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Toplam Gelir (Cari Dönem)</h5>
            <h3 style="color: var(--success);">${formatCurrency(incomeSum)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Toplam Gider</h5>
            <h3 style="color: var(--danger);">${formatCurrency(expenseSum)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(239, 68, 68, 0.1); color: var(--danger);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Kasa Durumu</h5>
            <h3 style="color: ${incomeSum - expenseSum >= 0 ? "var(--success)" : "var(--danger)"};">${formatCurrency(incomeSum - expenseSum)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(99, 102, 241, 0.1); color: var(--primary);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect><line x1="12" y1="4" x2="12" y2="20"></line></svg>
          </div>
        </div>
      </div>

      <div class="dashboard-row-equal">
        <!-- Gelir Ekle -->
        <div class="panel-card">
          <div class="panel-card-title">Mali İşlem Kaydı (Gelir/Gider Girişi)</div>
          <form onsubmit="handleNewTransaction(event)" class="card-form">
            <div class="form-group">
              <label class="form-label">İşlem Türü</label>
              <select id="fin-type" class="form-control">
                <option value="income">Gelir (+)</option>
                <option value="expense">Gider (-)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Açıklama</label>
              <input type="text" id="fin-item" class="form-control" placeholder="Örn: Kırtasiye Alımları" required>
            </div>
            <div class="form-group">
              <label class="form-label">Tutar (TL)</label>
              <input type="number" id="fin-amount" class="form-control" placeholder="Örn: 4500" required>
            </div>
            <div class="form-group">
              <label class="form-label">Kategori</label>
              <input type="text" id="fin-category" class="form-control" placeholder="Örn: Eğitim Materyali" required>
            </div>
            <div style="grid-column: 1 / -1; text-align: right;">
              <button type="submit" class="btn-primary" style="width:auto; margin:0;">Kaydet</button>
            </div>
          </form>
        </div>

        <!-- Ödeme Bekleyen Veliler -->
        <div class="panel-card">
          <div class="panel-card-title">Veli Ödemeleri ve Borç Durumları</div>
          <div class="table-responsive">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Veli</th>
                  <th>Toplam Ücret</th>
                  <th>Kalan Borç</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody id="mgr-finance-parents">
                <!-- Veli ödeme taksit durumları -->
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    renderMgrFinanceParents();
  }

  else if (viewName === "announcements") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Yeni Duyuru Yayınla</div>
        <form onsubmit="handlePublishAnnouncement(event)" class="card-form">
          <div class="form-group" style="grid-column: 1 / -1;">
            <label class="form-label">Duyuru Başlığı</label>
            <input type="text" id="ann-title" class="form-control" placeholder="Duyuru başlığını giriniz" required>
          </div>
          <div class="form-group">
            <label class="form-label">Hedef Kitle</label>
            <select id="ann-target" class="form-control">
              <option value="all">Tüm Okul (Müdür, Öğretmen, Veli)</option>
              <option value="teachers">Sadece Öğretmenler</option>
              <option value="parents">Sadece Veliler</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Yayıncı Adı</label>
            <input type="text" id="ann-author" class="form-control" value="${state.currentUser.name}" required>
          </div>
          <div class="form-group" style="grid-column: 1 / -1;">
            <label class="form-label">Duyuru İçeriği</label>
            <textarea id="ann-content" class="form-control" rows="4" placeholder="Duyuru detaylarını buraya yazın..." required></textarea>
          </div>
          <div style="grid-column: 1 / -1; text-align: right;">
            <button type="submit" class="btn-primary" style="width:auto; margin:0;">Yayınla ve Bildirim Gönder</button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Geçmiş Duyurular</div>
        <div id="mgr-announcements-list">
          <!-- List -->
        </div>
      </div>
    `;
    renderAnnouncementsList();
  }

  else if (viewName === "feedback") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Öneri ve Şikayet Havuzu</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Gönderen</th>
                <th>Tarih</th>
                <th>İçerik Geri Bildirimi</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody id="mgr-feedback-list">
              <!-- Feedback list will fill here -->
            </tbody>
          </table>
        </div>
      </div>
    `;
    renderMgrFeedbackList();
  }
}

// ==========================================
// 👩‍🏫 TEACHER (ÖĞRETMEN) VIEWS RENDERING
// ==========================================
function renderTeacherViews(viewName, container) {
  if (viewName === "dashboard") {
    // Show personal Schedule for teacher
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">
          <span>Kişisel Haftalık Ders Programı</span>
          <span style="font-size:0.85rem; font-weight:normal; color:var(--text-muted);">Öğretmen: ${state.currentUser.name}</span>
        </div>
        
        <div class="schedule-daily-grid">
          ${renderTeacherScheduleCards()}
        </div>
      </div>

      <div class="dashboard-row-equal">
        <div class="panel-card">
          <div class="panel-card-title">Bugünkü Sorumlu Olduğum Dersler</div>
          <div class="table-responsive">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Saat</th>
                  <th>Sınıf</th>
                  <th>Konu / Ders</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>09:00 - 10:30</td>
                  <td>12-A</td>
                  <td>Matematik - Logaritma</td>
                  <td><button class="btn-primary" style="margin:0; padding:0.25rem 0.75rem; font-size:0.8rem;" onclick="switchView('attendance')">Yoklama Al</button></td>
                </tr>
                <tr>
                  <td>11:00 - 12:30</td>
                  <td>12-B</td>
                  <td>Matematik - Limit</td>
                  <td><button class="btn-primary" style="margin:0; padding:0.25rem 0.75rem; font-size:0.8rem;" onclick="switchView('attendance')">Yoklama Al</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-card-title">Son Gönderilen Raporlar</div>
          <div class="table-responsive">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Rapor Başlığı</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>01.07.2026</td>
                  <td>Haziran Ayı Müfredat İlerleme Raporu</td>
                  <td><span class="badge-status success">Onaylandı</span></td>
                </tr>
                <tr>
                  <td>14.07.2026</td>
                  <td>Haftalık Veli Görüşmeleri ve Başarı Grafiği</td>
                  <td><span class="badge-status warning">İnceleniyor</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  else if (viewName === "attendance") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Ders Yoklama Kartı</div>
        
        <div style="margin-bottom: 1.5rem; display: flex; gap: 1rem; align-items: flex-end;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Sınıf Seçin</label>
            <select id="attendance-class-select" class="form-control" style="width:160px;" onchange="loadAttendanceStudents(this.value)">
              <option value="12-A">12-A Sınıfı</option>
              <option value="12-B">12-B Sınıfı</option>
              <option value="11-A">11-A Sınıfı</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Tarih</label>
            <input type="date" id="attendance-date" class="form-control" value="2026-07-14" style="width:160px;">
          </div>
        </div>

        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Öğrenci Adı</th>
                <th>Devamsızlık Durumu</th>
              </tr>
            </thead>
            <tbody id="attendance-students-body">
              <!-- Students dynamic rows -->
            </tbody>
          </table>
        </div>
        
        <div style="text-align: right; margin-top: 1.5rem;">
          <button class="btn-primary" style="width:auto; margin:0;" onclick="submitAttendance()">Yoklamayı Kaydet ve Veliye Bildir</button>
        </div>
      </div>
    `;
    loadAttendanceStudents("12-A");
  }

  else if (viewName === "exams") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Deneme Sınavı Not Giriş Modülü</div>
        <form onsubmit="handleNewExamScore(event)" class="card-form">
          <div class="form-group">
            <label class="form-label">Sınav Adı</label>
            <input type="text" id="exam-name-input" class="form-control" placeholder="Örn: TYT-5 Deneme" required>
          </div>
          <div class="form-group">
            <label class="form-label">Öğrenci Seçimi</label>
            <select id="exam-student-select" class="form-control" required>
              <!-- Students -->
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Matematik Neti (Maks 40)</label>
            <input type="number" step="0.25" id="exam-math" class="form-control" placeholder="0 - 40" required>
          </div>
          <div class="form-group">
            <label class="form-label">Fen Bilimleri Neti (Maks 20)</label>
            <input type="number" step="0.25" id="exam-science" class="form-control" placeholder="0 - 20" required>
          </div>
          <div class="form-group">
            <label class="form-label">Türkçe Neti (Maks 40)</label>
            <input type="number" step="0.25" id="exam-turkish" class="form-control" placeholder="0 - 40" required>
          </div>
          <div class="form-group">
            <label class="form-label">Sosyal Bilimler Neti (Maks 20)</label>
            <input type="number" step="0.25" id="exam-social" class="form-control" placeholder="0 - 20" required>
          </div>
          
          <div style="grid-column:1/-1; text-align:right;">
            <button type="submit" class="btn-primary" style="width:auto; margin:0;">Sonucu Kaydet ve Veliye Gönder</button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Son Girilen Sınav Sonuçları</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Öğrenci</th>
                <th>Sınav Adı</th>
                <th>Matematik</th>
                <th>Fen</th>
                <th>Türkçe</th>
                <th>Sosyal</th>
                <th>Toplam Net</th>
              </tr>
            </thead>
            <tbody id="teacher-recent-exams">
              <!-- Dynamic entries -->
            </tbody>
          </table>
        </div>
      </div>
    `;
    populateTeacherStudentsDropdown();
    renderTeacherRecentExams();
  }

  else if (viewName === "homeworks") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Yeni Ödev / Konu Paylaşımı</div>
        <form onsubmit="handleNewHomework(event)" class="card-form">
          <div class="form-group">
            <label class="form-label">Ders</label>
            <input type="text" id="hw-subject" class="form-control" value="${state.currentUser.subject}" readonly>
          </div>
          <div class="form-group">
            <label class="form-label">Öğrenci Seçin</label>
            <select id="hw-student-select" class="form-control" required>
              <!-- Students -->
            </select>
          </div>
          <div class="form-group" style="grid-column: 1 / -1;">
            <label class="form-label">Ödev / Konu Başlığı</label>
            <input type="text" id="hw-title" class="form-control" placeholder="Örn: Parabol Konusu Test 5-6 Çözümü" required>
          </div>
          <div class="form-group">
            <label class="form-label">Teslim Tarihi</label>
            <input type="date" id="hw-deadline" class="form-control" value="2026-07-20" required>
          </div>
          <div class="form-group">
            <label class="form-label">Kaynak Dosya (PDF/Video Link)</label>
            <input type="text" id="hw-resource" class="form-control" placeholder="https://youtube.com/... veya PDF linki">
          </div>
          <div style="grid-column: 1 / -1; text-align: right;">
            <button type="submit" class="btn-primary" style="width:auto; margin:0;">Ödevi Ata ve Kaydet</button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Aktif Ödev Listesi ve Teslimleri</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Öğrenci</th>
                <th>Ödev Başlığı</th>
                <th>Teslim Tarihi</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody id="teacher-homework-list">
              <!-- Homework list -->
            </tbody>
          </table>
        </div>
      </div>
    `;
    populateTeacherStudentsDropdown("hw-student-select");
    renderTeacherHomeworkList();
  }

  else if (viewName === "teacher_reports") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Müdürlük Makamına Rapor Hazırlama</div>
        <form onsubmit="handleSendReportToManager(event)" class="card-form">
          <div class="form-group" style="grid-column: 1 / -1;">
            <label class="form-label">Rapor Başlığı</label>
            <input type="text" id="rep-title" class="form-control" placeholder="Örn: 12-A Haftalık Matematik İlerleme Raporu" required>
          </div>
          <div class="form-group" style="grid-column: 1 / -1;">
            <label class="form-label">Rapor İçeriği / Rapor Notları</label>
            <textarea id="rep-content" class="form-control" rows="8" placeholder="Sınıfların genel durumu, eksik kalınan konular ve ek ders taleplerinizi buraya yazabilirsiniz..." required></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Ek Rapor Dosyası (İsteğe Bağlı)</label>
            <input type="file" class="form-control">
          </div>
          <div style="grid-column: 1 / -1; text-align: right;">
            <button type="submit" class="btn-primary" style="width:auto; margin:0;">Raporu Gönder</button>
          </div>
        </form>
      </div>
    `;
  }
}

// ==========================================
// 👨‍👩‍👧 PARENT (VELİ) VIEWS RENDERING
// ==========================================
function renderParentViews(viewName, container) {
  // Find child student info
  const student = state.db.students.find(s => s.id === state.currentUser.studentId);
  if (!student) {
    container.innerHTML = `<div class="panel-card">Bağlantılı Öğrenci Bulunamadı.</div>`;
    return;
  }

  if (viewName === "dashboard") {
    // Current attendance info today
    const hasAbsentToday = student.attendance.some(a => a.date === "2026-07-14" && a.status === "Gelmedi");
    const hasLateToday = student.attendance.some(a => a.date === "2026-07-14" && a.status === "Geç Kaldı");
    
    let attendanceStatusText = "Derste (Normal)";
    let attendanceClass = "success";
    if (hasAbsentToday) {
      attendanceStatusText = "Okula Gelmedi!";
      attendanceClass = "danger";
    } else if (hasLateToday) {
      attendanceStatusText = "Okula Geç Giriş Yaptı";
      attendanceClass = "warning";
    }

    // Last Mock score
    const lastScore = student.examScores[student.examScores.length - 1];
    const scoreVal = lastScore ? `${lastScore.total} Net` : "Girilmedi";

    // Unfinished homeworks
    const unfinishedHw = student.homeworks.filter(h => h.status !== "Yapıldı").length;

    container.innerHTML = `
      <!-- Quick Info cards -->
      <div class="stats-grid">
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Öğrenci</h5>
            <h3>${student.name}</h3>
            <span style="font-size:0.8rem; color:var(--text-muted); font-weight:600;">Sınıf: ${student.class} | No: ${student.number}</span>
          </div>
          <div class="stats-card-icon" style="background: rgba(99, 102, 241, 0.1); color: var(--primary);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Günlük Yoklama</h5>
            <span class="badge-status ${attendanceClass}" style="margin-top: 5px; font-size: 0.85rem;">
              ${attendanceStatusText}
            </span>
          </div>
          <div class="stats-card-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Son Sınav Sonucu</h5>
            <h3>${scoreVal}</h3>
            <span style="font-size:0.75rem; color:var(--text-muted);">${lastScore ? lastScore.name : ""}</span>
          </div>
          <div class="stats-card-icon" style="background: rgba(14, 165, 233, 0.1); color: var(--info);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Bekleyen Ödevler</h5>
            <h3 style="color: ${unfinishedHw > 0 ? "var(--warning)" : "var(--success)"}">${unfinishedHw} Adet</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(245, 158, 11, 0.1); color: var(--warning);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
        </div>
      </div>

      <div class="dashboard-row">
        <!-- Not Gelişim Grafiği -->
        <div class="panel-card">
          <div class="panel-card-title">Deneme Sınavları Gelişim Grafiği (Net Ortalaması)</div>
          <div id="parent-svg-chart-container">
            ${renderStudentLineChart(student)}
          </div>
        </div>

        <!-- Öğretmen Geri Bildirimleri -->
        <div class="panel-card">
          <div class="panel-card-title">Öğretmen Görüşleri</div>
          <div id="parent-feedback-notes" style="display:flex; flex-direction:column; gap: 0.75rem;">
            <!-- Notlar -->
          </div>
        </div>
      </div>

      <!-- Son Duyurular -->
      <div class="panel-card">
        <div class="panel-card-title">Kurumsal Duyurular</div>
        <div id="parent-announcements-list">
          <!-- Announcements targetting all/parents -->
        </div>
      </div>
    `;
    renderParentDashboardFeedback(student);
    renderParentAnnouncements();
  }

  else if (viewName === "progress") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Akademik Başarı Analizi ve Net Karnesi</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Sınav Adı</th>
                <th>Matematik Net</th>
                <th>Fen Bilimleri Net</th>
                <th>Türkçe Net</th>
                <th>Sosyal Bilimler Net</th>
                <th>Toplam Net</th>
              </tr>
            </thead>
            <tbody>
              ${student.examScores.map(score => `
                <tr>
                  <td><strong>${score.name}</strong></td>
                  <td>${score.math} Net</td>
                  <td>${score.science} Net</td>
                  <td>${score.turkish} Net</td>
                  <td>${score.social} Net</td>
                  <td><span class="badge-status success">${score.total} Net</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  else if (viewName === "parent_attendance") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">
          <span>Devamsızlık Takvim Detayı</span>
          <span style="font-size:0.8rem; font-weight:normal; color:var(--text-muted);">
            Toplam Devamsızlık: ${student.attendance.filter(a => a.status === "Gelmedi").length} Gün | Geç Kalma: ${student.attendance.filter(a => a.status === "Geç Kaldı").length} Gün
          </span>
        </div>
        
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
          Aşağıdaki takvimde çocuğunuzun devam ettiği günler <span style="color:var(--success); font-weight:bold;">Yeşil</span>, gelmediği günler <span style="color:var(--danger); font-weight:bold;">Kırmızı</span>, geç kaldığı günler ise <span style="color:var(--warning); font-weight:bold;">Turuncu</span> ile belirtilmiştir.
        </p>

        <div class="attendance-calendar-grid">
          <div class="calendar-day-header">Pzt</div>
          <div class="calendar-day-header">Sal</div>
          <div class="calendar-day-header">Çar</div>
          <div class="calendar-day-header">Per</div>
          <div class="calendar-day-header">Cum</div>
          <div class="calendar-day-header">Cmt</div>
          <div class="calendar-day-header">Paz</div>
          ${renderAttendanceCalendar(student)}
        </div>
      </div>
    `;
  }

  else if (viewName === "parent_homeworks") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Ödev Takip ve Teslim Çizelgesi</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Ders</th>
                <th>Ödev Başlığı</th>
                <th>Son Teslim</th>
                <th>Öğretmen Geri Bildirimi</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              ${student.homeworks.map(hw => {
                let statusBadge = `<span class="badge-status danger">Yapılmadı</span>`;
                if (hw.status === "Yapıldı") {
                  statusBadge = `<span class="badge-status success">Teslim Edildi</span>`;
                } else if (hw.status === "Beklemede") {
                  statusBadge = `<span class="badge-status warning">Yapılıyor</span>`;
                }
                return `
                  <tr>
                    <td><strong>${hw.subject}</strong></td>
                    <td>${hw.title}</td>
                    <td>${hw.deadline}</td>
                    <td style="font-style: italic; color: var(--text-muted); font-size: 0.85rem;">
                      ${hw.feedback || "-"}
                    </td>
                    <td>${statusBadge}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  else if (viewName === "payments") {
    const plan = state.currentUser.paymentPlan;
    container.innerHTML = `
      <div class="stats-grid">
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Toplam Tutar</h5>
            <h3>${formatCurrency(plan.total)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(99, 102, 241, 0.1); color: var(--primary);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect><line x1="12" y1="4" x2="12" y2="20"></line></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Ödenen Miktar</h5>
            <h3 style="color: var(--success);">${formatCurrency(plan.paid)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
        </div>
        <div class="stats-card">
          <div class="stats-card-info">
            <h5>Kalan Bakiye</h5>
            <h3 style="color: ${plan.remaining > 0 ? "var(--danger)" : "var(--success)"};">${formatCurrency(plan.remaining)}</h3>
          </div>
          <div class="stats-card-icon" style="background: rgba(239, 68, 68, 0.1); color: var(--danger);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Taksit Planı ve Online Ödeme</div>
        <div class="table-responsive">
          <table class="portal-table">
            <thead>
              <tr>
                <th>Dönem / Açıklama</th>
                <th>Miktar</th>
                <th>Son Ödeme Tarihi</th>
                <th>Ödeme Durumu</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              ${plan.installments.map(inst => {
                let statusBadge = `<span class="badge-status success">Ödendi</span>`;
                let actionBtn = `-`;
                if (inst.status === "Ödenmedi") {
                  statusBadge = `<span class="badge-status danger">Ödenmedi</span>`;
                  actionBtn = `<button class="btn-primary" style="margin:0; padding:0.4rem 1rem; font-size:0.8rem;" onclick="openPaymentModal('${inst.id}', ${inst.amount})">Ödeme Yap</button>`;
                }
                return `
                  <tr>
                    <td><strong>${inst.period}</strong></td>
                    <td>${formatCurrency(inst.amount)}</td>
                    <td>${inst.date}</td>
                    <td>${statusBadge}</td>
                    <td>${actionBtn}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  else if (viewName === "appointments") {
    container.innerHTML = `
      <div class="dashboard-row">
        <!-- Randevu Talebi -->
        <div class="panel-card">
          <div class="panel-card-title">Yeni Görüşme Randevusu Talep Edin</div>
          <form onsubmit="handleRequestAppointment(event)" class="card-form">
            <div class="form-group">
              <label class="form-label">Öğretmen Seçimi</label>
              <select id="apt-teacher-select" class="form-control" required>
                <!-- Teachers dynamic load -->
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Görüşme Tarihi</label>
              <input type="date" id="apt-date" class="form-control" value="2026-07-20" required>
            </div>
            <div class="form-group">
              <label class="form-label">Tercih Edilen Saat</label>
              <select id="apt-time" class="form-control" required>
                <option value="09:00">09:00</option>
                <option value="10:30">10:30</option>
                <option value="13:30">13:30</option>
                <option value="15:00">15:00</option>
                <option value="16:30">16:30</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Görüşme Türü</label>
              <select id="apt-type" class="form-control">
                <option value="Yüz Yüze">Yüz Yüze Görüşme</option>
                <option value="Online">Online Görüntülü Görüşme</option>
              </select>
            </div>
            <div style="grid-column:1/-1; text-align:right;">
              <button type="submit" class="btn-primary" style="width:auto; margin:0;">Randevu Talebini Gönder</button>
            </div>
          </form>
        </div>

        <!-- Randevu Geçmişi -->
        <div class="panel-card">
          <div class="panel-card-title">Geçmiş ve Aktif Randevularım</div>
          <div class="table-responsive">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Öğretmen</th>
                  <th>Tarih / Saat</th>
                  <th>Tür</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody id="parent-appointments-list">
                <!-- Loaded via JS -->
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    populateAptTeachersDropdown();
    renderParentAppointmentsList();
  }
}

// ==========================================
// 💬 COMMON FEATURES RENDERING (MESSAGES / CALENDAR)
// ==========================================
function renderCommonViews(viewName, container) {
  if (viewName === "messages") {
    container.innerHTML = `
      <div class="panel-card" style="padding:1rem;">
        <div class="chat-container">
          <!-- Chat sidebar of users -->
          <div class="chat-users-list" id="chat-users-list-container">
            <!-- Dynamic contacts -->
          </div>
          
          <!-- Chat Message Area -->
          <div class="chat-message-area">
            <div class="chat-header" id="active-chat-user-header">
              Lütfen görüşmek istediğiniz kişiyi seçin
            </div>
            <div class="chat-history" id="chat-messages-history">
              <div style="margin:auto; text-align:center; color:var(--text-muted);">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:1rem;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <p>Güvenli mesajlaşma modülü. Mesajlaşmak için sol menüden bir kullanıcı seçin.</p>
              </div>
            </div>
            <div class="chat-input-row" id="chat-input-wrapper" style="display:none;">
              <input type="text" id="chat-input-text" class="chat-input" placeholder="Mesajınızı buraya yazın..." onkeydown="handleChatKeyDown(event)">
              <button class="btn-send" onclick="sendChatMessage()">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    renderChatContactsList();
  }

  else if (viewName === "calendar") {
    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Kurumsal Akademik ve Sosyal Takvim</div>
        <div style="display:grid; grid-template-columns: 2fr 1.2fr; gap: 1.5rem;">
          
          <!-- Calendar Grid Mockup -->
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
              <h3 style="font-size:1.15rem; font-weight:700;">Temmuz 2026</h3>
              <div style="display:flex; gap:0.5rem;">
                <button class="btn-icon" style="width:32px; height:32px;"><</button>
                <button class="btn-icon" style="width:32px; height:32px;">></button>
              </div>
            </div>
            
            <div class="attendance-calendar-grid">
              <div class="calendar-day-header">Pt</div>
              <div class="calendar-day-header">Sa</div>
              <div class="calendar-day-header">Ça</div>
              <div class="calendar-day-header">Pe</div>
              <div class="calendar-day-header">Cu</div>
              <div class="calendar-day-header">Ct</div>
              <div class="calendar-day-header">Pz</div>
              
              <!-- First row spaces for July 2026 (starts on Wednesday) -->
              <div class="calendar-day-cell" style="opacity: 0.3;">29</div>
              <div class="calendar-day-cell" style="opacity: 0.3;">30</div>
              
              <div class="calendar-day-cell">1</div>
              <div class="calendar-day-cell">2</div>
              <div class="calendar-day-cell">3</div>
              <div class="calendar-day-cell">4</div>
              <div class="calendar-day-cell">5</div>
              
              <div class="calendar-day-cell">6</div>
              <div class="calendar-day-cell">7</div>
              <div class="calendar-day-cell">8</div>
              <div class="calendar-day-cell">9</div>
              <div class="calendar-day-cell">10</div>
              <div class="calendar-day-cell">11</div>
              <div class="calendar-day-cell">12</div>
              
              <div class="calendar-day-cell" style="border-color:var(--primary); background:rgba(var(--primary-rgb), 0.05);">13</div>
              <div class="calendar-day-cell" style="border-color:var(--primary); background:rgba(var(--primary-rgb), 0.1);">14 <div style="width:6px; height:6px; border-radius:50%; background:var(--primary); margin:auto;"></div></div>
              <div class="calendar-day-cell">15</div>
              <div class="calendar-day-cell">16</div>
              <div class="calendar-day-cell">17</div>
              <div class="calendar-day-cell" style="background: rgba(14, 165, 233, 0.1);">18 <div style="font-size:0.6rem; color:var(--info);">Deneme</div></div>
              <div class="calendar-day-cell" style="background: rgba(16, 185, 129, 0.1);">19 <div style="font-size:0.6rem; color:var(--success);">Veli T.</div></div>
              
              <div class="calendar-day-cell">20</div>
              <div class="calendar-day-cell">21</div>
              <div class="calendar-day-cell">22</div>
              <div class="calendar-day-cell">23</div>
              <div class="calendar-day-cell">24</div>
              <div class="calendar-day-cell">25</div>
              <div class="calendar-day-cell">26</div>
              
              <div class="calendar-day-cell">27</div>
              <div class="calendar-day-cell">28</div>
              <div class="calendar-day-cell">29</div>
              <div class="calendar-day-cell">30</div>
              <div class="calendar-day-cell">31</div>
              <div class="calendar-day-cell" style="opacity: 0.3;">1</div>
              <div class="calendar-day-cell" style="opacity: 0.3;">2</div>
            </div>
          </div>
          
          <!-- Events Details List -->
          <div>
            <h3 style="font-size:1.1rem; font-weight:700; margin-bottom:1rem; padding-top:2.5rem;">Etkinlikler</h3>
            <div style="display:flex; flex-direction:column; gap:0.75rem;">
              <div style="padding:0.75rem; border-radius:8px; border:1px solid var(--border-color); border-left: 4px solid var(--info); background:rgba(14, 165, 233, 0.02)">
                <div style="font-size:0.7rem; font-weight:700; color:var(--info);">18 TEMMUZ 2026</div>
                <div style="font-size:0.85rem; font-weight:700;">Türkiye Geneli TYT-4 Deneme Sınavı</div>
                <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Saat: 10:00 - Katılım Zorunludur.</div>
              </div>
              <div style="padding:0.75rem; border-radius:8px; border:1px solid var(--border-color); border-left: 4px solid var(--success); background:rgba(16, 185, 129, 0.02)">
                <div style="font-size:0.7rem; font-weight:700; color:var(--success);">19 TEMMUZ 2026</div>
                <div style="font-size:0.85rem; font-weight:700;">Veli Bilgilendirme ve Koordinasyon Toplantısı</div>
                <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Saat: 14:00 - Konferans Salonu.</div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    `;
  }
}

// Wrapper for checking common switch view
function overrideSwitchView(viewName) {
  if (viewName === "messages" || viewName === "calendar") {
    const viewport = document.getElementById("panel-viewport");
    viewport.innerHTML = "";
    
    // Update sidebar active state
    document.querySelectorAll(".sidebar-menu .menu-item").forEach(el => el.classList.remove("active"));
    const activeLnk = document.getElementById(`menu-lnk-${viewName}`);
    if (activeLnk) activeLnk.classList.add("active");
    
    document.getElementById("current-page-title").textContent = viewName === "messages" ? "Mesajlaşma Kutusu" : "Kurum Takvimi";
    renderCommonViews(viewName, viewport);
    return true;
  }
  return false;
}

const originalSwitchView = switchView;
switchView = function(viewName) {
  if (overrideSwitchView(viewName)) {
    state.currentView = viewName;
    return;
  }
  originalSwitchView(viewName);
};

// ==========================================================
// 🏢 MANAGER HELPER FUNCTIONS (DOM Populating & Actions)
// ==========================================================
function renderDashboardAnnouncements() {
  const container = document.getElementById("dashboard-announcements-list");
  if (!container) return;
  
  container.innerHTML = "";
  
  // Show last 2 announcements
  const list = state.db.announcements.slice(-2).reverse();
  if (list.length === 0) {
    container.innerHTML = "<p style='color:var(--text-muted); font-size:0.85rem;'>Duyuru bulunamadı.</p>";
    return;
  }
  
  list.forEach(ann => {
    const div = document.createElement("div");
    div.className = `announcement-item ${ann.target}`;
    div.innerHTML = `
      <div class="announcement-item-header">
        <span class="announcement-title">${ann.title}</span>
        <span class="announcement-meta">${ann.date} | ${ann.author}</span>
      </div>
      <div class="announcement-body">${ann.content}</div>
    `;
    container.appendChild(div);
  });
}

function renderDashboardFinance() {
  const container = document.getElementById("dashboard-finance-summary");
  if (!container) return;
  
  container.innerHTML = "";
  
  // Mix income and expense and show last 4
  const transactions = [];
  state.db.financials.income.forEach(i => transactions.push({ ...i, type: "income" }));
  state.db.financials.expense.forEach(e => transactions.push({ ...e, type: "expense" }));
  
  // Sort by date or ID reverse
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  const list = transactions.slice(0, 4);
  
  list.forEach(tr => {
    const trEl = document.createElement("tr");
    const badge = tr.type === "income" ? 
      `<span class="badge-status success">+ ${formatCurrency(tr.amount)}</span>` : 
      `<span class="badge-status danger">- ${formatCurrency(tr.amount)}</span>`;
      
    trEl.innerHTML = `
      <td>${tr.item}</td>
      <td>${tr.category}</td>
      <td>${badge}</td>
    `;
    container.appendChild(trEl);
  });
}

function toggleUserFormFields(role) {
  document.getElementById("field-username").style.display = "block";
  document.getElementById("field-class").style.display = role === "student" ? "block" : "none";
  document.getElementById("field-subject").style.display = role === "teacher" ? "block" : "none";
  document.getElementById("field-student").style.display = role === "parent" ? "block" : "none";
}

function populateStudentDropdown() {
  const dropdown = document.getElementById("new-user-parent-student");
  if (!dropdown) return;
  
  dropdown.innerHTML = "";
  state.db.students.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = `${s.name} (${s.class})`;
    dropdown.appendChild(opt);
  });
}

function renderMgrStudentList() {
  const tbody = document.getElementById("mgr-student-table-body");
  if (!tbody) return;
  
  tbody.innerHTML = "";
  
  state.db.students.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>#${s.number}</td>
      <td><strong>${s.name}</strong></td>
      <td>${s.class}</td>
      <td>${s.parentName || "Girilmedi"}</td>
      <td><span class="badge-status success">%94</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function handleCreateUser(e) {
  e.preventDefault();
  const role = document.getElementById("new-user-role").value;
  const name = document.getElementById("new-user-name").value.trim();
  const username = document.getElementById("new-user-uname").value.trim();
  
  if (role === "student") {
    const uclass = document.getElementById("new-user-class").value;
    const num = Math.floor(100 + Math.random() * 800).toString();
    
    // Add to students list
    const newStudent = {
      id: `std-${Date.now()}`,
      name: name,
      class: uclass,
      institutionId: state.currentSchool.id,
      number: num,
      parentName: "",
      attendance: [],
      examScores: [],
      homeworks: [],
      feedback: []
    };
    
    state.db.students.push(newStudent);
    showToast("Öğrenci Kaydı Başarılı", `${name} (${uclass}) kaydı oluşturuldu.`, "success");
  } 
  else if (role === "teacher") {
    const subject = document.getElementById("new-user-subject").value || "Öğretmen";
    const newTeacher = {
      id: `tch-${Date.now()}`,
      username: username,
      password: "123",
      name: name,
      role: "teacher",
      institutionId: state.currentSchool.id,
      subject: subject,
      classes: ["12-A"],
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`,
      schedule: []
    };
    state.db.users.teachers.push(newTeacher);
    showToast("Öğretmen Hesabı Oluşturuldu", `${name} (${subject}) için giriş yetkisi tanımlandı.`, "success");
  }
  else if (role === "parent") {
    const studentId = document.getElementById("new-user-parent-student").value;
    const student = state.db.students.find(s => s.id === studentId);
    
    const newParent = {
      id: `prt-${Date.now()}`,
      username: username,
      password: "123",
      name: name,
      role: "parent",
      institutionId: state.currentSchool.id,
      studentId: studentId,
      phone: "+90 (555) 000 0000",
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`,
      paymentPlan: { total: 80000, paid: 0, remaining: 80000, installments: [] }
    };
    
    if (student) {
      student.parentName = name;
    }
    
    state.db.users.parents.push(newParent);
    showToast("Veli Kaydı Tamamlandı", `${name} hesabı oluşturuldu. Bağlanan öğrenci: ${student ? student.name : "-"}`, "success");
  }

  // Refresh view tables
  renderMgrStudentList();
  populateStudentDropdown();
  
  // Clear forms
  document.getElementById("new-user-name").value = "";
  document.getElementById("new-user-uname").value = "";
}

function renderClassSyllabus(className) {
  const tbody = document.getElementById("class-syllabus-body");
  if (!tbody) return;
  
  tbody.innerHTML = "";
  
  // Hardcoded template schedule for mock visualization
  const mockSyllabus = [
    { day: "Pazartesi", hour: "09:00 - 10:30", subject: "Matematik", teacher: "Murat Özkan", status: "Onaylı" },
    { day: "Pazartesi", hour: "11:00 - 12:30", subject: "Türkçe", teacher: "Ayla Yıldız", status: "Onaylı" },
    { day: "Salı", hour: "09:00 - 10:30", subject: "Fizik", teacher: "Elif Demir", status: "Onaylı" },
    { day: "Çarşamba", hour: "14:00 - 15:30", subject: "Kimya", teacher: "Hasan Kaya", status: "Beklemede" }
  ];
  
  mockSyllabus.forEach((item, index) => {
    const tr = document.createElement("tr");
    const statusClass = item.status === "Onaylı" ? "success" : "warning";
    const actionBtn = item.status === "Beklemede" ? 
      `<button class="btn-primary" style="margin:0; padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="approveSyllabus(${index})">Onayla</button>` : `-`;
      
    tr.innerHTML = `
      <td><strong>${item.day}</strong></td>
      <td>${item.hour}</td>
      <td>${item.subject}</td>
      <td>${item.teacher}</td>
      <td><span class="badge-status ${statusClass}" id="syllabus-status-${index}">${item.status}</span></td>
      <td id="syllabus-action-${index}">${actionBtn}</td>
    `;
    tbody.appendChild(tr);
  });
}

function approveSyllabus(index) {
  const badge = document.getElementById(`syllabus-status-${index}`);
  const action = document.getElementById(`syllabus-action-${index}`);
  if (badge && action) {
    badge.className = "badge-status success";
    badge.textContent = "Onaylı";
    action.textContent = "-";
  }
  showToast("Ders Programı Onaylandı", "Ders saati onaylanarak öğrencilerin ve öğretmenlerin takvimine işlendi.", "success");
}

function renderMgrFinanceParents() {
  const tbody = document.getElementById("mgr-finance-parents");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  state.db.users.parents.forEach(p => {
    const tr = document.createElement("tr");
    const statusText = p.paymentPlan.remaining === 0 ? "Borçsuz" : "Kalan Taksit Var";
    const statusClass = p.paymentPlan.remaining === 0 ? "success" : "danger";
    
    tr.innerHTML = `
      <td><strong>${p.name}</strong></td>
      <td>${formatCurrency(p.paymentPlan.total)}</td>
      <td style="color:var(--danger); font-weight:700;">${formatCurrency(p.paymentPlan.remaining)}</td>
      <td><span class="badge-status ${statusClass}">${statusText}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function handleNewTransaction(e) {
  e.preventDefault();
  const type = document.getElementById("fin-type").value;
  const item = document.getElementById("fin-item").value.trim();
  const amount = parseFloat(document.getElementById("fin-amount").value);
  const category = document.getElementById("fin-category").value.trim();
  const today = new Date().toISOString().split('T')[0];

  const transaction = { id: `tr-${Date.now()}`, item, amount, date: today, category };

  if (type === "income") {
    state.db.financials.income.push(transaction);
    showToast("Gelir Kaydedildi", `${item} başarıyla gelirlere eklendi.`, "success");
  } else {
    state.db.financials.expense.push(transaction);
    showToast("Gider Kaydedildi", `${item} gider fişi işlendi.`, "warning");
  }

  // Clear inputs
  document.getElementById("fin-item").value = "";
  document.getElementById("fin-amount").value = "";
  document.getElementById("fin-category").value = "";
  
  // Switch to finance view again to redraw
  switchView("finance");
}

function handlePublishAnnouncement(e) {
  e.preventDefault();
  const title = document.getElementById("ann-title").value.trim();
  const content = document.getElementById("ann-content").value.trim();
  const target = document.getElementById("ann-target").value;
  const author = document.getElementById("ann-author").value.trim();
  const today = new Date().toISOString().split('T')[0];

  const newAnn = {
    id: `ann-${Date.now()}`,
    title,
    content,
    target,
    date: today,
    author
  };

  state.db.announcements.push(newAnn);
  showToast("Duyuru Yayınlandı", "Duyuru tüm ilgili kullanıcılara anında ulaştırıldı.", "success");
  addNotification("Yeni Duyuru", title, "info");

  // Reset inputs
  document.getElementById("ann-title").value = "";
  document.getElementById("ann-content").value = "";
  
  renderAnnouncementsList();
}

function renderAnnouncementsList() {
  const container = document.getElementById("mgr-announcements-list");
  if (!container) return;
  
  container.innerHTML = "";
  
  const list = [...state.db.announcements].reverse();
  list.forEach(ann => {
    const div = document.createElement("div");
    div.className = `announcement-item ${ann.target}`;
    div.innerHTML = `
      <div class="announcement-item-header">
        <strong style="color:var(--primary); font-size:1rem;">${ann.title}</strong>
        <span class="announcement-meta">${ann.date} | Kitle: <strong>${ann.target}</strong></span>
      </div>
      <div class="announcement-body" style="margin-top:0.4rem;">${ann.content}</div>
    `;
    container.appendChild(div);
  });
}

function renderMgrFeedbackList() {
  const tbody = document.getElementById("mgr-feedback-list");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  state.db.feedbacks.forEach(f => {
    const tr = document.createElement("tr");
    const statusClass = f.status === "Okundu" ? "success" : "warning";
    const actionBtn = f.status === "Beklemede" ? 
      `<button class="btn-primary" style="margin:0; padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="markFeedbackRead('${f.id}')">Okundu İşaretle</button>` : `-`;
      
    tr.innerHTML = `
      <td><strong>${f.sender}</strong></td>
      <td>${f.date}</td>
      <td style="max-width:300px; white-space:normal;">${f.content}</td>
      <td><span class="badge-status ${statusClass}" id="fb-status-${f.id}">${f.status}</span></td>
      <td id="fb-action-${f.id}">${actionBtn}</td>
    `;
    tbody.appendChild(tr);
  });
}

function markFeedbackRead(id) {
  const f = state.db.feedbacks.find(x => x.id === id);
  if (f) {
    f.status = "Okundu";
    const badge = document.getElementById(`fb-status-${id}`);
    const action = document.getElementById(`fb-action-${id}`);
    if (badge && action) {
      badge.className = "badge-status success";
      badge.textContent = "Okundu";
      action.textContent = "-";
    }
    showToast("Geribildirim Okundu", "Şikayet/Öneri durumu güncellendi.", "info");
  }
}

// ==========================================================
// 👩‍🏫 TEACHER HELPER FUNCTIONS (Yoklama, Sınav Girişi, Ödev)
// ==========================================================
function renderTeacherScheduleCards() {
  const days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma"];
  return days.map(day => {
    const daySchedules = state.db.users.teachers[0].schedule.filter(s => s.day === day);
    const scheduleHtml = daySchedules.map(ds => `
      <div style="margin-top:0.5rem; padding-top:0.5rem; border-top:1px dashed var(--border-color)">
        <div class="schedule-time">${ds.hour}</div>
        <div class="schedule-class">${ds.class}</div>
        <div class="schedule-subject">${ds.subject}</div>
      </div>
    `).join("");
    
    // Add mark to today
    const isToday = day === "Salı"; // simulated today is Salı
    return `
      <div class="schedule-card ${isToday ? 'today' : ''}">
        <h4 style="font-weight:700;">${day} ${isToday ? '(Bugün)' : ''}</h4>
        ${scheduleHtml || '<div style="font-size:0.8rem; color:var(--text-muted); margin-top:0.5rem;">Dersiniz bulunmuyor</div>'}
      </div>
    `;
  }).join("");
}

function loadAttendanceStudents(className) {
  const tbody = document.getElementById("attendance-students-body");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const classStudents = state.db.students.filter(s => s.class === className);
  if (classStudents.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:var(--text-muted);">Sınıfta öğrenci bulunamadı</td></tr>`;
    return;
  }
  
  classStudents.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>#${s.number}</td>
      <td><strong>${s.name}</strong></td>
      <td>
        <div style="display:flex; gap:0.5rem;">
          <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; cursor:pointer;">
            <input type="radio" name="att-status-${s.id}" value="Derste" checked> Derste
          </label>
          <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; cursor:pointer; color:var(--danger);">
            <input type="radio" name="att-status-${s.id}" value="Gelmedi"> Gelmedi
          </label>
          <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; cursor:pointer; color:var(--warning);">
            <input type="radio" name="att-status-${s.id}" value="Geç Kaldı"> Geç Kaldı
          </label>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function submitAttendance() {
  const className = document.getElementById("attendance-class-select").value;
  const date = document.getElementById("attendance-date").value;
  const classStudents = state.db.students.filter(s => s.class === className);
  
  classStudents.forEach(s => {
    const radio = document.querySelector(`input[name="att-status-${s.id}"]:checked`);
    if (radio) {
      const status = radio.value;
      
      // Update student attendance log
      // Clean previous logs for same date if exist
      s.attendance = s.attendance.filter(a => a.date !== date);
      
      if (status !== "Derste") {
        s.attendance.push({ date, status });
        
        // Simulating push notification to Parent
        const parent = state.db.users.parents.find(p => p.studentId === s.id);
        if (parent) {
          addNotification("Devamsızlık Bildirimi", `${s.name} bugün okula: ${status}`, "warning");
        }
      }
    }
  });

  showToast("Yoklama Kaydedildi", `${className} sınıfı yoklama listesi sisteme kaydedildi. Velilere anlık sms/bildirim gönderildi.`, "success");
}

function populateTeacherStudentsDropdown(elemId = "exam-student-select") {
  const dropdown = document.getElementById(elemId);
  if (!dropdown) return;
  dropdown.innerHTML = "";
  
  state.db.students.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = `${s.name} (${s.class})`;
    dropdown.appendChild(opt);
  });
}

function handleNewExamScore(e) {
  e.preventDefault();
  const studentId = document.getElementById("exam-student-select").value;
  const examName = document.getElementById("exam-name-input").value.trim();
  const math = parseFloat(document.getElementById("exam-math").value);
  const science = parseFloat(document.getElementById("exam-science").value);
  const turkish = parseFloat(document.getElementById("exam-turkish").value);
  const social = parseFloat(document.getElementById("exam-social").value);
  
  const total = math + science + turkish + social;
  const student = state.db.students.find(s => s.id === studentId);
  
  if (student) {
    const today = new Date().toISOString().split('T')[0];
    student.examScores.push({
      name: examName,
      date: today,
      math,
      science,
      turkish,
      social,
      total
    });

    showToast("Sınav Sonucu Girildi", `${student.name} için ${examName} netleri kaydedildi.`, "success");
    
    // Notify parent
    addNotification("Yeni Sınav Sonucu", `${student.name} - ${examName} sonucu açıklandı: ${total} Net`, "success");
  }

  // Reset
  document.getElementById("exam-math").value = "";
  document.getElementById("exam-science").value = "";
  document.getElementById("exam-turkish").value = "";
  document.getElementById("exam-social").value = "";
  
  renderTeacherRecentExams();
}

function renderTeacherRecentExams() {
  const tbody = document.getElementById("teacher-recent-exams");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const list = [];
  state.db.students.forEach(s => {
    s.examScores.forEach(score => {
      list.push({ studentName: s.name, class: s.class, ...score });
    });
  });
  
  // sort by exam date reverse
  list.sort((a,b) => new Date(b.date) - new Date(a.date));
  const recent = list.slice(0, 5);
  
  recent.forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.studentName} (${item.class})</strong></td>
      <td>${item.name}</td>
      <td>${item.math} Net</td>
      <td>${item.science} Net</td>
      <td>${item.turkish} Net</td>
      <td>${item.social} Net</td>
      <td><span class="badge-status success">${item.total} Net</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function handleNewHomework(e) {
  e.preventDefault();
  const studentId = document.getElementById("hw-student-select").value;
  const title = document.getElementById("hw-title").value.trim();
  const deadline = document.getElementById("hw-deadline").value;
  const resource = document.getElementById("hw-resource").value.trim();
  const subject = document.getElementById("hw-subject").value;
  
  const student = state.db.students.find(s => s.id === studentId);
  if (student) {
    student.homeworks.push({
      id: `hw-${Date.now()}`,
      subject,
      title,
      deadline,
      status: "Beklemede",
      feedback: ""
    });
    
    showToast("Ödev Atandı", `${student.name} öğrencisine ödev atandı.`, "success");
    addNotification("Ödev Ataması", `${subject} dersinden yeni ödev eklendi. Son teslim: ${deadline}`, "info");
  }

  // Clear inputs
  document.getElementById("hw-title").value = "";
  document.getElementById("hw-resource").value = "";
  
  renderTeacherHomeworkList();
}

function renderTeacherHomeworkList() {
  const tbody = document.getElementById("teacher-homework-list");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  state.db.students.forEach(s => {
    s.homeworks.forEach(hw => {
      const tr = document.createElement("tr");
      let statusBadge = `<span class="badge-status danger">Yapılmadı</span>`;
      let actionBtn = `<button class="btn-primary" style="margin:0; padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="checkTeacherHomework('${s.id}', '${hw.id}')">Kontrol Et</button>`;
      
      if (hw.status === "Yapıldı") {
        statusBadge = `<span class="badge-status success">Yapıldı</span>`;
        actionBtn = `<span style="font-size:0.8rem; color:var(--text-muted);">Kontrol Edildi</span>`;
      }
      
      tr.innerHTML = `
        <td><strong>${s.name} (${s.class})</strong></td>
        <td>${hw.title}</td>
        <td>${hw.deadline}</td>
        <td>${statusBadge}</td>
        <td>${actionBtn}</td>
      `;
      tbody.appendChild(tr);
    });
  });
}

function checkTeacherHomework(studentId, hwId) {
  const student = state.db.students.find(s => s.id === studentId);
  if (student) {
    const hw = student.homeworks.find(h => h.id === hwId);
    if (hw) {
      hw.status = "Yapıldı";
      hw.feedback = "Ödev kontrol edildi, gayet başarılı.";
      showToast("Ödev Onaylandı", "Ödev tamamlandı olarak işaretlendi.", "success");
      renderTeacherHomeworkList();
    }
  }
}

function handleSendReportToManager(e) {
  e.preventDefault();
  const title = document.getElementById("rep-title").value.trim();
  const content = document.getElementById("rep-content").value.trim();
  
  // Submit feedback to manager list so manager can view it
  state.db.feedbacks.push({
    id: `fdb-${Date.now()}`,
    sender: `${state.currentUser.name} (Öğretmen)`,
    content: `[RAPOR] ${title}: ${content}`,
    date: new Date().toISOString().split('T')[0],
    status: "Beklemede"
  });

  showToast("Rapor İletildi", "Raporunuz başarıyla müdürlük paneline gönderildi.", "success");
  
  // Clear forms
  document.getElementById("rep-title").value = "";
  document.getElementById("rep-content").value = "";
}

// ==========================================================
// 👨‍👩‍👧 PARENT HELPER FUNCTIONS (Gelişim Grafiği, Takvim, Ödeme)
// ==========================================================
function renderStudentLineChart(student) {
  const scores = student.examScores;
  if (scores.length === 0) {
    return `<div style="text-align:center; color:var(--text-muted); padding:2rem;">Girilen sınav sonucu bulunamadı</div>`;
  }
  
  // Calculate points for SVG line chart
  const padding = 30;
  const width = 450;
  const height = 150;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  
  // Map points based on indices and scores (min net: 0, max net: 120)
  const points = scores.map((s, index) => {
    const x = padding + (index / (scores.length - 1 || 1)) * chartWidth;
    const y = padding + chartHeight - (s.total / 120) * chartHeight;
    return `${x},${y}`;
  }).join(" ");

  const pointsList = scores.map((s, index) => {
    const x = padding + (index / (scores.length - 1 || 1)) * chartWidth;
    const y = padding + chartHeight - (s.total / 120) * chartHeight;
    return `<circle cx="${x}" cy="${y}" r="5" class="chart-point" data-net="${s.total}" data-name="${s.name}"></circle>`;
  }).join("");

  return `
    <svg viewBox="0 0 ${width} ${height}" class="line-chart-svg">
      <!-- Grid lines -->
      <line x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}" stroke="var(--border-color)" stroke-width="1"></line>
      <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="var(--border-color)" stroke-width="1"></line>
      
      <!-- Chart line path -->
      <polyline fill="none" stroke="var(--primary)" stroke-width="3" points="${points}"></polyline>
      
      <!-- Points -->
      ${pointsList}
      
      <!-- Axis Labels -->
      <text x="${padding}" y="${height - padding + 15}" font-size="9" fill="var(--text-muted)" text-anchor="middle">Eylül</text>
      <text x="${width - padding}" y="${height - padding + 15}" font-size="9" fill="var(--text-muted)" text-anchor="middle">Aralık</text>
    </svg>
    <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted); font-weight:600; margin-top:0.5rem; padding: 0 10px;">
      ${scores.map(s => `<span>${s.name} (${s.total} Net)</span>`).join("")}
    </div>
  `;
}

function renderParentDashboardFeedback(student) {
  const container = document.getElementById("parent-feedback-notes");
  if (!container) return;
  
  container.innerHTML = "";
  
  if (student.feedback.length === 0) {
    container.innerHTML = "<p style='color:var(--text-muted); font-size:0.85rem;'>Henüz öğretmen yorumu girilmemiş.</p>";
    return;
  }
  
  student.feedback.forEach(fb => {
    const div = document.createElement("div");
    div.style.padding = "0.75rem";
    div.style.borderRadius = "8px";
    div.style.border = "1px solid var(--border-color)";
    div.style.background = "rgba(var(--primary-rgb), 0.01)";
    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; font-size:0.75rem; font-weight:700; color:var(--primary); margin-bottom:2px;">
        <span>${fb.teacherName}</span>
        <span style="color:var(--text-muted); font-weight:normal;">${fb.date}</span>
      </div>
      <p style="font-size:0.85rem; color:var(--text-main); line-height:1.4;">${fb.text}</p>
    `;
    container.appendChild(div);
  });
}

function renderParentAnnouncements() {
  const container = document.getElementById("parent-announcements-list");
  if (!container) return;
  
  container.innerHTML = "";
  
  // Filter announcements for all or parents
  const list = state.db.announcements.filter(a => a.target === "all" || a.target === "parents").reverse();
  
  list.forEach(ann => {
    const div = document.createElement("div");
    div.className = `announcement-item ${ann.target}`;
    div.innerHTML = `
      <div class="announcement-item-header">
        <span class="announcement-title">${ann.title}</span>
        <span class="announcement-meta">${ann.date} | Müdürlük</span>
      </div>
      <div class="announcement-body">${ann.content}</div>
    `;
    container.appendChild(div);
  });
}

function renderAttendanceCalendar(student) {
  // Mock Calendar days representation for July 2026
  // Days 1 to 31
  const daysInMonth = 31;
  const startDayOffset = 2; // Wednesday starts
  
  let html = "";
  
  // Empty slots for offsets
  for (let i = 0; i < startDayOffset; i++) {
    html += `<div class="calendar-day-cell" style="opacity: 0;"></div>`;
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dayStr = day < 10 ? `0${day}` : `${day}`;
    const dateStr = `2026-07-${dayStr}`;
    
    // Check if student has attendance log on this day
    const log = student.attendance.find(a => a.date === dateStr);
    let cellClass = "present";
    let statusText = "Derste";
    
    if (log) {
      if (log.status === "Gelmedi") {
        cellClass = "absent";
        statusText = "Gelm.";
      } else if (log.status === "Geç Kaldı") {
        cellClass = "late";
        statusText = "Geç";
      }
    }
    
    // Force some mock attendance days in previous months if july is empty
    if (day === 8) { cellClass = "absent"; statusText = "Gelmedi"; }
    else if (day === 12) { cellClass = "late"; statusText = "Geç K."; }
    else if (day === 20) { cellClass = "absent"; statusText = "Gelmedi"; }

    html += `
      <div class="calendar-day-cell ${cellClass}">
        <span>${day}</span>
        <span style="font-size:0.6rem; opacity:0.8;">${statusText}</span>
      </div>
    `;
  }
  
  return html;
}

// 3D Card Payment Modal Interaction
let activePaymentInstallmentId = null;

function openPaymentModal(installmentId, amount) {
  activePaymentInstallmentId = installmentId;
  const overlay = document.getElementById("modal-overlay");
  
  document.getElementById("modal-title").textContent = "Güvenli Online Taksit Ödemesi";
  
  document.getElementById("modal-body").innerHTML = `
    <div style="text-align: center; margin-bottom: 1rem; font-weight:700;">
      Ödenecek Tutar: <span style="color:var(--success); font-size:1.25rem;">${formatCurrency(amount)}</span>
    </div>
    
    <!-- 3D Card Flip Visual -->
    <div class="card-wrapper">
      <div class="credit-card-sim" id="card-inner-flip">
        <!-- Front Face -->
        <div class="card-face card-front">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="card-chip"></div>
            <div style="font-weight:bold; font-style:italic;">Mastercard</div>
          </div>
          <div class="card-number" id="card-num-display">•••• •••• •••• ••••</div>
          <div class="card-bottom">
            <div>
              <div style="font-size:0.5rem; opacity:0.7; text-transform:uppercase;">Kart Sahibi</div>
              <div id="card-name-display" style="font-weight:700;">MEHMET KAYA</div>
            </div>
            <div>
              <div style="font-size:0.5rem; opacity:0.7; text-transform:uppercase;">Son Kul.</div>
              <div id="card-date-display" style="font-weight:700;">12/29</div>
            </div>
          </div>
        </div>
        
        <!-- Back Face -->
        <div class="card-face card-back">
          <div class="card-black-strip"></div>
          <div class="card-signature-cvv">
            <span style="font-size:0.5rem; opacity:0.7; text-transform:uppercase; margin-right:10px; color:#fff;">CVV</span>
            <span id="card-cvv-display" style="font-weight:bold;">•••</span>
          </div>
          <div style="font-size:0.6rem; opacity:0.6; margin-top:20px; text-align:center;">
            Bu kart simülasyonu 3D Secure güvenli altyapısıyla şifrelenmiştir.
          </div>
        </div>
      </div>
    </div>
    
    <!-- Form Inputs -->
    <form id="payment-card-form" onsubmit="handleCreditCardPayment(event)">
      <div class="form-group">
        <label class="form-label">Kart Numarası</label>
        <input type="text" id="pay-card-number" class="form-control" placeholder="4355 8899 2211 4433" maxlength="19" required oninput="formatCardNum(this)">
      </div>
      <div class="form-group">
        <label class="form-label">Kart Sahibi Adı</label>
        <input type="text" id="pay-card-name" class="form-control" placeholder="MUSTAFA KAYA" required oninput="updateCardName(this.value)">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
        <div class="form-group">
          <label class="form-label">Son Kullanma Tarihi</label>
          <input type="text" id="pay-card-expiry" class="form-control" placeholder="08/30" maxlength="5" required oninput="formatExpiry(this)">
        </div>
        <div class="form-group">
          <label class="form-label">Güvenlik Kodu (CVV)</label>
          <input type="password" id="pay-card-cvv" class="form-control" placeholder="123" maxlength="3" required onfocus="flipCard(true)" onblur="flipCard(false)" oninput="updateCardCvv(this.value)">
        </div>
      </div>
    </form>
  `;
  
  document.getElementById("modal-footer").innerHTML = `
    <button class="btn-secondary" onclick="closeModal(null)">Vazgeç</button>
    <button class="btn-primary" style="margin:0;" onclick="submitCardPaymentForm()">Güvenli Ödeme Yap</button>
  `;
  
  overlay.classList.add("active");
}

function submitCardPaymentForm() {
  const form = document.getElementById("payment-card-form");
  if (form.reportValidity()) {
    form.dispatchEvent(new Event("submit"));
  }
}

// Formatting inputs
function formatCardNum(el) {
  let val = el.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
  let matches = val.match(/\d{4,16}/g);
  let match = matches && matches[0] || '';
  let parts = [];

  for (let i=0, len=match.length; i<len; i+=4) {
    parts.push(match.substring(i, i+4));
  }

  if (parts.length > 0) {
    el.value = parts.join(' ');
  } else {
    el.value = val;
  }
  
  document.getElementById("card-num-display").textContent = el.value || "•••• •••• •••• ••••";
}

function updateCardName(val) {
  document.getElementById("card-name-display").textContent = val.toUpperCase() || "MEHMET KAYA";
}

function formatExpiry(el) {
  let val = el.value.replace(/[^0-9]/g, '');
  if (val.length >= 2) {
    el.value = val.substring(0,2) + '/' + val.substring(2,4);
  } else {
    el.value = val;
  }
  document.getElementById("card-date-display").textContent = el.value || "12/29";
}

function updateCardCvv(val) {
  document.getElementById("card-cvv-display").textContent = val || "•••";
}

function flipCard(shouldFlip) {
  const card = document.getElementById("card-inner-flip");
  if (card) {
    if (shouldFlip) card.classList.add("flipped");
    else card.classList.remove("flipped");
  }
}

function handleCreditCardPayment(e) {
  e.preventDefault();
  
  // Simulate loader animation on button
  const payBtn = document.querySelector("#modal-footer .btn-primary");
  payBtn.textContent = "Lütfen Bekleyin...";
  payBtn.disabled = true;
  
  setTimeout(() => {
    // Process local state payment update
    const plan = state.currentUser.paymentPlan;
    const inst = plan.installments.find(i => i.id === activePaymentInstallmentId);
    
    if (inst) {
      inst.status = "Ödendi";
      inst.date = new Date().toISOString().split('T')[0];
      
      plan.paid += inst.amount;
      plan.remaining -= inst.amount;
      
      // Add income transaction to school db
      state.db.financials.income.push({
        id: `inc-${Date.now()}`,
        item: `Veli Online Taksit Ödemesi (${state.currentUser.name})`,
        amount: inst.amount,
        date: inst.date,
        category: "Kayıt Geliri"
      });

      showToast("Ödeme Onaylandı", `${formatCurrency(inst.amount)} tutarındaki taksit başarıyla tahsil edildi. Makbuzunuz e-posta ile gönderildi.`, "success");
      addNotification("Mali İşlem", `Veli ${state.currentUser.name} online taksit ödemesi gerçekleştirdi.`, "success");
    }
    
    closeModal(null);
    switchView("payments");
  }, 2000);
}

function populateAptTeachersDropdown() {
  const dropdown = document.getElementById("apt-teacher-select");
  if (!dropdown) return;
  dropdown.innerHTML = "";
  
  state.db.users.teachers.forEach(t => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.name} (${t.subject})`;
    dropdown.appendChild(opt);
  });
}

function handleRequestAppointment(e) {
  e.preventDefault();
  const teacherId = document.getElementById("apt-teacher-select").value;
  const teacher = state.db.users.teachers.find(t => t.id === teacherId);
  const date = document.getElementById("apt-date").value;
  const time = document.getElementById("apt-time").value;
  const type = document.getElementById("apt-type").value;
  
  state.db.appointments.push({
    id: `apt-${Date.now()}`,
    parentId: state.currentUser.id,
    parentName: state.currentUser.name,
    teacherId: teacherId,
    teacherName: teacher ? teacher.name : "Öğretmen",
    date,
    time,
    type,
    status: "Beklemede"
  });

  showToast("Randevu Talebi Gönderildi", "Randevunuz onaylanmak üzere öğretmene iletildi.", "success");
  
  renderParentAppointmentsList();
}

function renderParentAppointmentsList() {
  const tbody = document.getElementById("parent-appointments-list");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  // filter appointments for this parent
  const list = state.db.appointments.filter(a => a.parentId === state.currentUser.id);
  
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Randevu talebiniz bulunmuyor.</td></tr>`;
    return;
  }
  
  list.forEach(a => {
    const tr = document.createElement("tr");
    const statusClass = a.status === "Onaylandı" ? "success" : "warning";
    tr.innerHTML = `
      <td><strong>${a.teacherName}</strong></td>
      <td>${a.date} | ${a.time}</td>
      <td>${a.type}</td>
      <td><span class="badge-status ${statusClass}">${a.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================================
// 💬 MESSAGING AND CHAT LOGIC (Real-time Simulation)
// ==========================================================
function renderChatContactsList() {
  const listContainer = document.getElementById("chat-users-list-container");
  if (!listContainer) return;
  listContainer.innerHTML = "";
  
  // Contacts based on roles
  let contacts = [];
  const role = state.currentUser.role;
  
  if (role === "manager") {
    // Managers can message everyone (teachers and parents)
    state.db.users.teachers.forEach(t => contacts.push({ ...t, sub: "Öğretmen" }));
    state.db.users.parents.forEach(p => contacts.push({ ...p, sub: "Veli" }));
  } 
  else if (role === "teacher") {
    // Teachers can message managers and parents
    state.db.users.managers.forEach(m => contacts.push({ ...m, sub: "Kurum Müdürü" }));
    state.db.users.parents.forEach(p => contacts.push({ ...p, sub: "Veli" }));
  } 
  else if (role === "parent") {
    // Parents can message managers and teachers
    state.db.users.managers.forEach(m => contacts.push({ ...m, sub: "Kurum Müdürü" }));
    state.db.users.teachers.forEach(t => contacts.push({ ...t, sub: "Öğretmen" }));
  }

  contacts.forEach(cnt => {
    const lastMsg = getChatLastMessage(cnt.id);
    const item = document.createElement("div");
    item.className = `chat-user-item ${state.activeChatUserId === cnt.id ? 'active' : ''}`;
    item.onclick = () => selectActiveChatUser(cnt);
    
    item.innerHTML = `
      <img src="${cnt.avatar}" class="chat-user-avatar" alt="Avatar">
      <div class="chat-user-meta">
        <div class="chat-user-meta-top">
          <span class="chat-user-name">${cnt.name}</span>
          <span class="chat-user-time">${lastMsg ? lastMsg.time : ""}</span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="chat-user-lastmsg">${lastMsg ? lastMsg.text : cnt.sub}</span>
        </div>
      </div>
    `;
    listContainer.appendChild(item);
  });
}

function getChatLastMessage(userId) {
  const list = state.db.messages.filter(m => 
    (m.from === state.currentUser.id && m.to === userId) || 
    (m.from === userId && m.to === state.currentUser.id)
  );
  return list[list.length - 1] || null;
}

function selectActiveChatUser(user) {
  state.activeChatUserId = user.id;
  
  // Highlight in sidebar list
  document.querySelectorAll(".chat-users-list .chat-user-item").forEach(el => el.classList.remove("active"));
  
  // Refresh active user header
  const header = document.getElementById("active-chat-user-header");
  header.innerHTML = `
    <img src="${user.avatar}" class="chat-user-avatar" style="width:32px; height:32px;" alt="Avatar">
    <div>
      <div style="font-size:0.9rem; font-weight:700;">${user.name}</div>
      <div style="font-size:0.7rem; color:var(--success); font-weight:600;">● Çevrimiçi</div>
    </div>
  `;
  
  // Show input field
  document.getElementById("chat-input-wrapper").style.display = "flex";
  
  // Render message log
  renderActiveChatHistory();
}

function renderActiveChatHistory() {
  const historyContainer = document.getElementById("chat-messages-history");
  if (!historyContainer) return;
  historyContainer.innerHTML = "";
  
  const chatMessages = state.db.messages.filter(m => 
    (m.from === state.currentUser.id && m.to === state.activeChatUserId) || 
    (m.from === state.activeChatUserId && m.to === state.currentUser.id)
  );
  
  if (chatMessages.length === 0) {
    historyContainer.innerHTML = `<div style="margin:auto; text-align:center; color:var(--text-muted); font-size:0.8rem;">Sohbeti başlatmak için ilk mesajı siz gönderin!</div>`;
    return;
  }
  
  chatMessages.forEach(msg => {
    const isSent = msg.from === state.currentUser.id;
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${isSent ? 'sent' : 'received'}`;
    bubble.innerHTML = `
      <div>${msg.text}</div>
      <div class="chat-bubble-time">${msg.time}</div>
    `;
    historyContainer.appendChild(bubble);
  });
  
  // Auto scroll to bottom
  historyContainer.scrollTop = historyContainer.scrollHeight;
}

function handleChatKeyDown(e) {
  if (e.key === "Enter") {
    sendChatMessage();
  }
}

function sendChatMessage() {
  const input = document.getElementById("chat-input-text");
  const text = input.value.trim();
  if (!text || !state.activeChatUserId) return;
  
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  const newMsg = {
    id: `msg-${Date.now()}`,
    from: state.currentUser.id,
    to: state.activeChatUserId,
    senderName: state.currentUser.name,
    receiverName: "", // Optional
    text,
    time: timeStr,
    date: now.toISOString().split('T')[0],
    read: true
  };
  
  state.db.messages.push(newMsg);
  input.value = "";
  
  // Redraw chat screen
  renderActiveChatHistory();
  renderChatContactsList();
  
  // Simulating an instant automated AI reply from the contact for realistic demo showcase
  simulateAutomaticChatReply(state.activeChatUserId, text);
}

function simulateAutomaticChatReply(senderId, parentText) {
  setTimeout(() => {
    // Only reply if we are still chatting with the same user
    if (state.activeChatUserId !== senderId) return;
    
    const sender = state.db.users.teachers.find(t => t.id === senderId) || 
                   state.db.users.parents.find(p => p.id === senderId) ||
                   state.db.users.managers.find(m => m.id === senderId);
                   
    if (!sender) return;
    
    // Auto response pool
    const responses = [
      "Mesajınız alındı, en kısa sürede detayları inceleyip size geri dönüş sağlayacağım.",
      "Teşekkür ederim, bilgilendirme için minnettarım. İyi çalışmalar dilerim.",
      "Tabii ki, yarınki rehberlik dersi sonrası bu konuyu öğrenciyle birebir değerlendireceğim.",
      "Konu hakkında müdür beyle görüşüp size onay durumunu bildireceğim.",
      "Çok teşekkürler hocam, Ali'nin çalışma programını bu yönde revize edeceğiz."
    ];
    
    const replyText = responses[Math.floor(Math.random() * responses.length)];
    
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    state.db.messages.push({
      id: `msg-${Date.now()}`,
      from: senderId,
      to: state.currentUser.id,
      senderName: sender.name,
      receiverName: state.currentUser.name,
      text: replyText,
      time: timeStr,
      date: now.toISOString().split('T')[0],
      read: false
    });
    
    renderActiveChatHistory();
    renderChatContactsList();
    
    // Fire dynamic toast notification and sound simulation
    showToast(sender.name, replyText, "info");
    addNotification(sender.name, replyText, "info");
  }, 3000);
}

function setupMessagingListener() {
  // Can be used to register global message watchers if required
}

// ==========================================
// 🔔 GLOBAL NOTIFICATIONS & TOAST POPUPS
// ==========================================
function showToast(title, desc, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  
  const toast = document.createElement("div");
  toast.className = `toast-msg ${type}`;
  
  const icons = {
    success: "✓",
    info: "ℹ",
    warning: "⚠",
    danger: "✕"
  };
  
  toast.innerHTML = `
    <div class="toast-icon">${icons[type]}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${desc}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;
  
  container.appendChild(toast);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.remove();
    }
  }, 5000);
}

function addNotification(title, desc, type = "success") {
  const notif = {
    id: Date.now(),
    title,
    desc,
    type,
    time: "Az önce"
  };
  state.notifications.unshift(notif);
  
  // Highlight bell badge
  const badge = document.getElementById("notif-badge");
  if (badge) {
    badge.style.display = "block";
  }
}

function showNotificationsDropdown() {
  // Simulating opening modal containing notifications
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "Son Bildirimler ve Duyurular";
  
  let listHtml = state.notifications.map(n => `
    <div style="padding:0.75rem; border-bottom:1px solid var(--border-color); display:flex; gap:0.75rem; align-items:flex-start;">
      <div style="width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:rgba(var(--primary-rgb),0.05); color:var(--primary); font-weight:bold;">
        ℹ
      </div>
      <div>
        <div style="font-size:0.85rem; font-weight:700;">${n.title}</div>
        <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">${n.desc}</div>
        <div style="font-size:0.65rem; color:var(--text-muted); margin-top:4px;">${n.time}</div>
      </div>
    </div>
  `).join("");
  
  if (state.notifications.length === 0) {
    listHtml = `<div style="text-align:center; padding:2rem; color:var(--text-muted);">Bildirim bulunmuyor.</div>`;
  }
  
  document.getElementById("modal-body").innerHTML = listHtml;
  document.getElementById("modal-footer").innerHTML = `
    <button class="btn-primary" style="margin:0; width:100%;" onclick="closeModal(null); clearNotifBadge();">Hepsini Okundu İşaretle</button>
  `;
  
  overlay.classList.add("active");
}

function clearNotifBadge() {
  const badge = document.getElementById("notif-badge");
  if (badge) {
    badge.style.display = "none";
  }
}

// ==========================================
// 🛠️ GENERAL MODAL SYSTEM
// ==========================================
function closeModal(e) {
  if (e && e.target !== document.getElementById("modal-overlay")) return;
  document.getElementById("modal-overlay").classList.remove("active");
}

function openAddSyllabusModal() {
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "Ders Saati Girişi";
  document.getElementById("modal-body").innerHTML = `
    <form id="new-syllabus-form">
      <div class="form-group">
        <label class="form-label">Gün</label>
        <select id="syl-day" class="form-control">
          <option value="Pazartesi">Pazartesi</option>
          <option value="Salı">Salı</option>
          <option value="Çarşamba">Çarşamba</option>
          <option value="Perşembe">Perşembe</option>
          <option value="Cuma">Cuma</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Saat Aralığı</label>
        <input type="text" id="syl-hour" class="form-control" placeholder="Örn: 13:30 - 15:00" required>
      </div>
      <div class="form-group">
        <label class="form-label">Ders Konusu</label>
        <input type="text" id="syl-subject" class="form-control" placeholder="Örn: Biyoloji" required>
      </div>
      <div class="form-group">
        <label class="form-label">Ders Öğretmeni</label>
        <input type="text" id="syl-teacher" class="form-control" placeholder="Örn: Esra Demir" required>
      </div>
    </form>
  `;
  
  document.getElementById("modal-footer").innerHTML = `
    <button class="btn-secondary" onclick="closeModal(null)">Vazgeç</button>
    <button class="btn-primary" style="margin:0;" onclick="submitNewSyllabus()">Kaydet ve Onaya Gönder</button>
  `;
  
  overlay.classList.add("active");
}

function submitNewSyllabus() {
  const form = document.getElementById("new-syllabus-form");
  if (form.reportValidity()) {
    const className = document.getElementById("syllabus-class-selector").value;
    showToast("Program Eklendi", `${className} için yeni ders saati başarıyla eklendi (Onay bekliyor).`, "success");
    closeModal(null);
  }
}

// Helpers
function formatCurrency(val) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0 }).format(val);
}
