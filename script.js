/* ==========================
   SNACKBAR POPUP
========================== */
function showSnackbar(message) {
    const sb = document.getElementById("snackbar");
    if (!sb) return;
    sb.textContent = message;
    sb.classList.add("show");
    clearTimeout(sb._timeout);
    sb._timeout = setTimeout(() => {
        sb.classList.remove("show");
    }, 2400);
}

/* ==========================
   PER-SECTION HISTORY (UNDO/REDO)
========================== */

function pushHistory(section) {
    // Grab current state for section and push to history stack
    const map = {
        projects: 'projects',
        announcements: 'announcements',
        calendar: 'calendar',
        org: 'org',
        contacts: 'contacts'
    };
    const key = map[section];
    if (!key) return;
    const state = JSON.parse(localStorage.getItem(key)) || [];
    const hKey = `history_${section}`;
    const rKey = `redo_${section}`;
    const history = JSON.parse(localStorage.getItem(hKey)) || [];
    history.push(JSON.parse(JSON.stringify(state)));
    localStorage.setItem(hKey, JSON.stringify(history));
    // clear redo on new action
    localStorage.setItem(rKey, JSON.stringify([]));
}

function undoSection(section) {
    const hKey = `history_${section}`;
    const rKey = `redo_${section}`;
    const key = {
        projects: 'projects',
        announcements: 'announcements',
        calendar: 'calendar',
        org: 'org',
        contacts: 'contacts'
    }[section];
    const history = JSON.parse(localStorage.getItem(hKey)) || [];
    const redo = JSON.parse(localStorage.getItem(rKey)) || [];

    if (history.length === 0) {
        showSnackbar('Nothing to undo');
        return;
    }

    // push current to redo
    const current = JSON.parse(localStorage.getItem(key)) || [];
    redo.push(JSON.parse(JSON.stringify(current)));

    // pop previous and restore
    const prev = history.pop();
    localStorage.setItem(key, JSON.stringify(prev || []));
    localStorage.setItem(hKey, JSON.stringify(history));
    localStorage.setItem(rKey, JSON.stringify(redo));

    // reload only that section
    reloadSection(section);
    showSnackbar('Undo successful');
}

function redoSection(section) {
    const hKey = `history_${section}`;
    const rKey = `redo_${section}`;
    const key = {
        projects: 'projects',
        announcements: 'announcements',
        calendar: 'calendar',
        org: 'org',
        contacts: 'contacts'
    }[section];
    const history = JSON.parse(localStorage.getItem(hKey)) || [];
    const redo = JSON.parse(localStorage.getItem(rKey)) || [];

    if (redo.length === 0) {
        showSnackbar('Nothing to redo');
        return;
    }

    // push current to history
    const current = JSON.parse(localStorage.getItem(key)) || [];
    history.push(JSON.parse(JSON.stringify(current)));

    // pop redo and restore
    const next = redo.pop();
    localStorage.setItem(key, JSON.stringify(next || []));
    localStorage.setItem(hKey, JSON.stringify(history));
    localStorage.setItem(rKey, JSON.stringify(redo));

    reloadSection(section);
    showSnackbar('Redo successful');
}

function reloadSection(section) {
    switch (section) {
        case 'projects': loadProjects(); break;
        case 'announcements': loadAnnouncements(); break;
        case 'calendar': loadCalendar(); break;
        case 'org': loadOrg(); break;
        case 'contacts': loadContacts(); break;
    }
    updateDashboard();
}

function undoProjects(){ undoSection('projects'); }
function redoProjects(){ redoSection('projects'); }
function undoAnnouncements(){ undoSection('announcements'); }
function redoAnnouncements(){ redoSection('announcements'); }
function undoCalendar(){ undoSection('calendar'); }
function redoCalendar(){ redoSection('calendar'); }
function undoOrg(){ undoSection('org'); }
function redoOrg(){ redoSection('org'); }
function undoContacts(){ undoSection('contacts'); }
function redoContacts(){ redoSection('contacts'); }

/* ==========================
   LOGIN SYSTEM
========================== */
function login() {
    const user = (document.getElementById("login-username") || {}).value?.trim();
    const pass = (document.getElementById("login-password") || {}).value?.trim();

    if (user === "admin" && pass === "admin123") {
        localStorage.setItem("role", "admin");
        showPortal("admin");
        showSnackbar("Logged in as admin");
        return;
    } else if (user === "user" && pass === "user123") {
        localStorage.setItem("role", "user");
        showPortal("user");
        showSnackbar("Logged in as user");
        return;
    } else {
        showSnackbar("Invalid username or password");
    }
}

function showPortal(role) {
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("portal").classList.remove("hidden");

    // Show correct nav
    document.getElementById("admin-nav").classList.toggle("hidden", role !== "admin");
    document.getElementById("user-nav").classList.toggle("hidden", role !== "user");

    initializeDefaults();
    // load every section
    loadProjects();
    loadAnnouncements();
    loadCalendar();
    loadOrg();
    loadContacts();
    updateDashboard();
}

function logout() {
    localStorage.removeItem("role");
    location.reload();
}

/* Auto-login check */
window.addEventListener('load', () => {
    const role = localStorage.getItem("role");
    if (role) showPortal(role);
});

/* ==========================
   DEFAULT DATA
========================== */
function initializeDefaults() {
    // Projects default (10)
    if (!localStorage.getItem("projects")) {
        const defaultProjects = [
            { title: "Community Clean-up", desc: "Weekly clean-up drives", obj: "Improve cleanliness", budget: "₱5,000", status: "Completed" },
            { title: "Youth Leadership Seminar", desc: "Seminar for youth leadership skills", obj: "Develop leadership", budget: "₱10,000", status: "Ongoing" },
            { title: "Tree Planting", desc: "Planting trees in barangay parks", obj: "Promote environment", budget: "₱7,000", status: "Planned" },
            { title: "Health Awareness Campaign", desc: "Monthly health info drives", obj: "Raise awareness", budget: "₱4,000", status: "Planned" },
            { title: "Sports Program", desc: "Inter-barangay sports activities", obj: "Promote fitness", budget: "₱8,000", status: "Planned" },
            { title: "Reading Initiative", desc: "Book donation and reading sessions", obj: "Improve literacy", budget: "₱3,500", status: "Planned" },
            { title: "Music Workshop", desc: "Workshops for aspiring young musicians", obj: "Develop talent", budget: "₱6,000", status: "Planned" },
            { title: "Art and Crafts Exhibit", desc: "Showcase local youth artwork", obj: "Promote creativity", budget: "₱5,500", status: "Planned" },
            { title: "Computer Literacy Program", desc: "Basic computing classes for youth", obj: "Enhance skills", budget: "₱9,000", status: "Planned" },
            { title: "Clean Water Project", desc: "Community water sanitation program", obj: "Improve health", budget: "₱12,000", status: "Planned" }
        ];
        localStorage.setItem("projects", JSON.stringify(defaultProjects));
    }

    // Announcements
    if (!localStorage.getItem("announcements")) {
        const defaultAnnouncements = [
            { title: "Barangay Meeting", date: "Nov 25, 2025", desc: "Reminder for all SK officials to attend the monthly meeting." },
            { title: "Youth Festival", date: "Dec 5, 2025", desc: "All youth are invited to participate in the annual festival activities." },
            { title: "Tree Planting Event", date: "Dec 7, 2025", desc: "Join us for the tree planting activity in the park." },
            { title: "Sports Program Launch", date: "Dec 10, 2025", desc: "Opening ceremony for inter-barangay sports program." },
            { title: "Health Awareness Drive", date: "Dec 12, 2025", desc: "Free health check-ups and consultations for youth." },
            { title: "Art Exhibit", date: "Dec 15, 2025", desc: "Local youth art exhibition at the community hall." },
            { title: "Music Workshop", date: "Dec 18, 2025", desc: "Workshop for young musicians, register early." },
            { title: "Computer Literacy Program", date: "Dec 20, 2025", desc: "Learn basic computer skills for free." },
            { title: "Reading Initiative", date: "Dec 22, 2025", desc: "Donate books and join our reading session." },
            { title: "Clean Water Campaign", date: "Dec 25, 2025", desc: "Community clean water and sanitation program." }
        ];
        localStorage.setItem("announcements", JSON.stringify(defaultAnnouncements));
    }

    // Calendar
    if (!localStorage.getItem("calendar")) {
        const defaultCalendar = [
            { date: "Nov 25, 2025", title: "Community Clean-up", desc: "Weekly clean-up drives" },
            { date: "Dec 1, 2025", title: "Youth Leadership Seminar", desc: "Seminar for youth leadership skills" },
            { date: "Dec 5, 2025", title: "Youth Festival", desc: "Annual youth festival with games, seminars, and contests." },
            { date: "Dec 7, 2025", title: "Tree Planting", desc: "Plant trees in the community park." },
            { date: "Dec 10, 2025", title: "Sports Program", desc: "Inter-barangay sports program opening." },
            { date: "Dec 12, 2025", title: "Health Awareness Campaign", desc: "Free health check-ups and consultations." },
            { date: "Dec 15, 2025", title: "Art and Crafts Exhibit", desc: "Display youth artwork at community hall." },
            { date: "Dec 18, 2025", title: "Music Workshop", desc: "Workshop for aspiring musicians." },
            { date: "Dec 20, 2025", title: "Computer Literacy Program", desc: "Free computer classes for youth." },
            { date: "Dec 25, 2025", title: "Clean Water Project", desc: "Community clean water and sanitation initiative." }
        ];
        localStorage.setItem("calendar", JSON.stringify(defaultCalendar));
    }

    // Org chart
    if (!localStorage.getItem("org")) {
        const defaultOrg = [
            { name: "Gio Campit", role: "SK Chairman", img: "gio.jpg" },
            { name: "Marianito Frane", role: "SK Secretary", img: "marianito.jpg" },
            { name: "Elthon-Jhon Mendoza", role: "SK Treasurer", img: "ej.jpg" },
            { name: "Jay Renz Ilagan", role: "SK Councilor 1", img: "jay.jpg" },
            { name: "Kobe Casañas", role: "SK Councilor 2", img: "kobe.jpg" }
        ];
        localStorage.setItem("org", JSON.stringify(defaultOrg));
    }

    // Contacts
    if (!localStorage.getItem("contacts")) {
        const defaultContacts = [
            { title: "Primary Emergency Services", phone: "911", protected: true },
            { title: "SK Hotline", phone: "777-233", protected: true },
            { title: "Philippine Red Cross", phone: "143", protected: true },
            { title: "PNP", phone: "117", protected: true },
            { title: "BFP", phone: "(02) 8426-0219, (02) 8426-0246", protected: true },
            { title: "NDRRMC", phone: "(02) 8911-5061 to 65", protected: true },
            { title: "DOH", phone: "1555", protected: true },
            { title: "NCMH", phone: "0917-899-8727 (USAP)", protected: true },
            { title: "PCG", phone: "(02) 8527-3877", protected: true },
            { title: "PHIVOLCS", phone: "(02) 8426-1468 to 79", protected: true },
            { title: "PAGASA", phone: "(02) 8284-0800", protected: true },
            { title: "Complaint Hotline", phone: "8888", protected: true },
            { title: "MMDA", phone: "136", protected: true }
        ];
        localStorage.setItem("contacts", JSON.stringify(defaultContacts));
    }
}

/* ==========================
   SECTION SWITCHER
========================== */
function toggleContent(id) {
    document.querySelectorAll(".content-section").forEach(sec => sec.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
}

/* ==========================
   DASHBOARD
========================== */
function updateDashboard() {
    const projects = JSON.parse(localStorage.getItem("projects")) || [];
    const ann = JSON.parse(localStorage.getItem("announcements")) || [];
    const cal = JSON.parse(localStorage.getItem("calendar")) || [];
    const org = JSON.parse(localStorage.getItem("org")) || [];
    const contacts = JSON.parse(localStorage.getItem("contacts")) || [];

    const elP = document.getElementById("projects-count");
    if (elP) elP.innerText = projects.length;

    const elAnn = document.getElementById("ann-count");
    if (elAnn) elAnn.innerText = ann.length;

    const elCal = document.getElementById("cal-count");
    if (elCal) elCal.innerText = cal.length;

    const elOrg = document.getElementById("org-count");
    if (elOrg) elOrg.innerText = org.length;

    const elContacts = document.getElementById("contacts-count");
    if (elContacts) elContacts.innerText = contacts.length;
}

/* ==========================
   PROJECTS 
========================== */
function loadProjects() {
    const list = JSON.parse(localStorage.getItem("projects")) || [];
    const tbody = document.getElementById("projectsTable");
    const adminList = document.getElementById("adminProjectsList");
    if (tbody) tbody.innerHTML = "";
    if (adminList) adminList.innerHTML = "";

    list.forEach((p, i) => {
        if (tbody) {
            tbody.innerHTML += `<tr>
                <td>${escapeHtml(p.title)}</td>
                <td>${escapeHtml(p.desc)}</td>
                <td>${escapeHtml(p.obj)}</td>
                <td>${escapeHtml(p.budget)}</td>
                <td>${escapeHtml(p.status)}</td>
            </tr>`;
        }
        if (adminList) {
            adminList.innerHTML += `<div class="project-card">
                <strong>${escapeHtml(p.title)}</strong>
                <p>${escapeHtml(p.desc)}</p>
                <p><em>Objectives:</em> ${escapeHtml(p.obj)}</p>
                <p><em>Budget:</em> ${escapeHtml(p.budget)} &nbsp; <em>Status:</em> ${escapeHtml(p.status)}</p>
                <button class="remove-btn" onclick="removeProject(${i})">Remove</button>
            </div>`;
        }
    });

    updateDashboard();
    if (adminList) {
        adminList.scrollTop = adminList.scrollHeight;
    }
}

function addProject() {
    pushHistory('projects');

    const title = (document.getElementById('p-title') || {}).value?.trim();
    const desc = (document.getElementById('p-desc') || {}).value?.trim();
    const obj = (document.getElementById('p-obj') || {}).value?.trim();
    const budget = (document.getElementById('p-budget') || {}).value?.trim();
    const status = (document.getElementById('p-status') || {}).value?.trim();

    if (!title || !desc || !obj || !budget || !status) {
        showSnackbar('Fill all project fields');
        return;
    }

    const list = JSON.parse(localStorage.getItem('projects')) || [];
    list.push({ title, desc, obj, budget, status });
    localStorage.setItem('projects', JSON.stringify(list));

    loadProjects();
    showSnackbar('Project added');
    ['p-title','p-desc','p-obj','p-budget','p-status'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}

function removeProject(i) {
    pushHistory('projects');
    const list = JSON.parse(localStorage.getItem('projects')) || [];
    if (i < 0 || i >= list.length) return;
    list.splice(i,1);
    localStorage.setItem('projects', JSON.stringify(list));
    loadProjects();
    showSnackbar('Project removed');
}

/* ==========================
   ANNOUNCEMENTS
========================== */
function loadAnnouncements() {
    const list = JSON.parse(localStorage.getItem("announcements")) || [];
    const view = document.getElementById("announcementList");
    const admin = document.getElementById("adminAnnouncementList");
    if (view) view.innerHTML = "";
    if (admin) admin.innerHTML = "";

    list.forEach((a,i)=> {
        if (view) view.innerHTML += `<div class="announcement"><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.date)}</p><p>${escapeHtml(a.desc)}</p></div>`;
        if (admin) admin.innerHTML += `<div class="announcement"><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.date)}</p><p>${escapeHtml(a.desc)}</p><button class="remove-btn" onclick="removeAnnouncement(${i})">Remove</button></div>`;
    });
    updateDashboard();
    if (admin) admin.scrollTop = admin.scrollHeight;
}

function addAnnouncement() {
    pushHistory('announcements');
    const title = (document.getElementById('a-title') || {}).value?.trim();
    const date = (document.getElementById('a-date') || {}).value?.trim();
    const desc = (document.getElementById('a-desc') || {}).value?.trim();
    if (!title || !date || !desc) { showSnackbar('Fill all fields'); return; }
    const list = JSON.parse(localStorage.getItem('announcements')) || [];
    list.push({ title, date, desc });
    localStorage.setItem('announcements', JSON.stringify(list));
    loadAnnouncements();
    showSnackbar('Announcement added');
    ['a-title','a-date','a-desc'].forEach(id=>{ if(document.getElementById(id)) document.getElementById(id).value=''; });
}

function removeAnnouncement(i) {
    pushHistory('announcements');
    const list = JSON.parse(localStorage.getItem('announcements')) || [];
    if (i<0||i>=list.length) return;
    list.splice(i,1);
    localStorage.setItem('announcements', JSON.stringify(list));
    loadAnnouncements();
    showSnackbar('Announcement removed');
}

/* ==========================
   CALENDAR 
========================== */
function loadCalendar() {
    const list = JSON.parse(localStorage.getItem("calendar")) || [];
    const view = document.getElementById("calendarList");
    const admin = document.getElementById("adminCalendarList");
    if (view) view.innerHTML = "";
    if (admin) admin.innerHTML = "";
    list.forEach((e,i) => {
        if (view) view.innerHTML += `<tr><td>${escapeHtml(e.date)}</td><td>${escapeHtml(e.title)}</td><td>${escapeHtml(e.desc)}</td></tr>`;
        if (admin) admin.innerHTML += `<div class="announcement"><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.date)}</p><p>${escapeHtml(e.desc)}</p><button class="remove-btn" onclick="removeCalendar(${i})">Remove</button></div>`;
    });
    if (admin) admin.scrollTop = admin.scrollHeight;
    updateDashboard();
}

function addCalendar() {
    pushHistory('calendar');
    const date = (document.getElementById('c-date') || {}).value?.trim();
    const title = (document.getElementById('c-title') || {}).value?.trim();
    const desc = (document.getElementById('c-desc') || {}).value?.trim();
    if (!date||!title||!desc) { showSnackbar('Fill all fields'); return; }
    const list = JSON.parse(localStorage.getItem('calendar')) || [];
    list.push({ date, title, desc });
    localStorage.setItem('calendar', JSON.stringify(list));
    loadCalendar();
    showSnackbar('Event added');
    ['c-date','c-title','c-desc'].forEach(id=>{ if(document.getElementById(id)) document.getElementById(id).value=''; });
}

function removeCalendar(i) {
    pushHistory('calendar');
    const list = JSON.parse(localStorage.getItem('calendar')) || [];
    if (i<0||i>=list.length) return;
    list.splice(i,1);
    localStorage.setItem('calendar', JSON.stringify(list));
    loadCalendar();
    showSnackbar('Event removed');
}

/* ==========================
   ORG CHART
========================== */
function loadOrg() {
    const list = JSON.parse(localStorage.getItem('org')) || [];
    const container = document.getElementById('orgList');
    const admin = document.getElementById('adminOrgList');
    if (container) container.innerHTML = '';
    if (admin) admin.innerHTML = '';
    list.forEach((o,i) => {
        if (container) container.innerHTML += `<div class="org-member"><img src="${escapeHtml(o.img)}" alt=""><h3>${escapeHtml(o.role)}</h3><p>${escapeHtml(o.name)}</p></div>`;
        if (admin) admin.innerHTML += `<div class="org-member"><img src="${escapeHtml(o.img)}" alt=""><h3>${escapeHtml(o.role)}</h3><p>${escapeHtml(o.name)}</p><button class="remove-btn" onclick="removeOrg(${i})">Remove</button></div>`;
    });
    if (admin) admin.scrollTop = admin.scrollHeight;
    updateDashboard();
}

function addOrg() {
    pushHistory('org');
    const name = (document.getElementById('o-name') || {}).value?.trim();
    const role = (document.getElementById('o-role') || {}).value?.trim();
    const img = (document.getElementById('o-img') || {}).value?.trim();
    if (!name||!role||!img) { showSnackbar('Fill all fields'); return; }
    const list = JSON.parse(localStorage.getItem('org')) || [];
    list.push({ name, role, img });
    localStorage.setItem('org', JSON.stringify(list));
    loadOrg();
    showSnackbar('Official added');
    ['o-name','o-role','o-img'].forEach(id=>{ if(document.getElementById(id)) document.getElementById(id).value=''; });
}

function removeOrg(i) {
    pushHistory('org');
    const list = JSON.parse(localStorage.getItem('org')) || [];
    if (i<0||i>=list.length) return;
    list.splice(i,1);
    localStorage.setItem('org', JSON.stringify(list));
    loadOrg();
    showSnackbar('Official removed');
}

/* ==========================
   CONTACTS 
========================== */
function loadContacts() {
    const list = JSON.parse(localStorage.getItem('contacts')) || [];
    const container = document.getElementById('contactsList');
    const admin = document.getElementById('adminContactList');
    if (container) container.innerHTML = '';
    if (admin) admin.innerHTML = '';
    list.forEach((c,i) => {
        if (container) container.innerHTML += `<div class="contact-card"><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.phone)}</p></div>`;
        if (admin) admin.innerHTML += `<div class="contact-card"><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.phone)}</p>${c.protected?'<p class="protected-note">Protected</p>':`<button class="remove-btn" onclick="removeContact(${i})">Remove</button>`}</div>`;
    });
    if (admin) admin.scrollTop = admin.scrollHeight;
    updateDashboard();
}

function addContact() {
    pushHistory('contacts');
    const title = (document.getElementById('ct-name') || {}).value?.trim();
    const phone = (document.getElementById('ct-phone') || {}).value?.trim();
    if (!title||!phone) { showSnackbar('Fill all fields'); return; }
    const list = JSON.parse(localStorage.getItem('contacts')) || [];
    list.push({ title, phone, protected: false });
    localStorage.setItem('contacts', JSON.stringify(list));
    loadContacts();
    showSnackbar('Contact added');
    ['ct-name','ct-phone'].forEach(id=>{ if(document.getElementById(id)) document.getElementById(id).value=''; });
}

function removeContact(i) {
    pushHistory('contacts');
    const list = JSON.parse(localStorage.getItem('contacts')) || [];
    if (!list[i]) return;
    if (list[i].protected) { showSnackbar('This contact is protected'); return; }
    list.splice(i,1);
    localStorage.setItem('contacts', JSON.stringify(list));
    loadContacts();
    showSnackbar('Contact removed');
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return String(unsafe).replace(/[&<>"'`=\/]/g, function (s) {
        return ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
            "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;'
        })[s];
    });
}
