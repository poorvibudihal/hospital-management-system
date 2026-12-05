const API = '/api/v1/patients';

const $ = (id) => document.getElementById(id);
const patientModal = new bootstrap.Modal($('patientModal'));
const deleteModal = new bootstrap.Modal($('deleteModal'));
const detailModal = new bootstrap.Modal($('detailModal'));
let deleteId = null;
let allPatients = [];

// ---- Doctors list: patients are assigned by choosing from this list ----
const DOCTORS = [
    { name: 'Dr. Anil Rao',      dept: 'Cardiology',       icon: 'bi-heart-pulse',      color: '#e5484d' },
    { name: 'Dr. Meera Shetty',  dept: 'Neurology',        icon: 'bi-lightning-charge', color: '#7b4fd0' },
    { name: 'Dr. Suresh Kamath', dept: 'Orthopedics',      icon: 'bi-person-walking',   color: '#f08a24' },
    { name: 'Dr. Priya Nair',    dept: 'Pediatrics',       icon: 'bi-emoji-smile',      color: '#0aa5a8' },
    { name: 'Dr. Rahul Bhat',    dept: 'General Medicine', icon: 'bi-hospital',         color: '#1c6dd0' },
    { name: 'Dr. Kavitha Hegde', dept: 'Gynecology',       icon: 'bi-gender-female',    color: '#d6409f' },
    { name: 'Dr. Mohan Pai',     dept: 'ENT',              icon: 'bi-soundwave',        color: '#27ae60' },
    { name: 'Dr. Divya Kulal',   dept: 'Dermatology',      icon: 'bi-droplet',          color: '#0e8fbf' }
];

const AVATAR_COLORS = ['#1c6dd0', '#0aa5a8', '#7b4fd0', '#f08a24', '#27ae60', '#d6409f', '#e5484d'];

function doctorInfo(name) {
    return DOCTORS.find((d) => d.name === name) || { name: name, dept: 'Other', icon: 'bi-person', color: '#6b7c8f' };
}

function avatarColor(name) {
    let h = 0;
    for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) % 997;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

function showAlert(message, type = 'success') {
    const div = document.createElement('div');
    div.className = `alert alert-${type} alert-dismissible fade show shadow`;
    div.setAttribute('role', 'alert');
    div.textContent = message;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn-close';
    close.setAttribute('data-bs-dismiss', 'alert');
    div.appendChild(close);
    $('alertBox').appendChild(div);
    setTimeout(() => div.remove(), 4000);
}

async function request(url, options) {
    const res = await fetch(url, options);
    if (!res.ok) {
        let msg = `Request failed (${res.status})`;
        try { const err = await res.json(); if (err.message) msg = err.message; } catch (e) { /* ignore */ }
        throw new Error(msg);
    }
    return res.status === 204 ? null : res.json();
}

function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
}

function genderClass(g) {
    const x = String(g).toLowerCase();
    return x === 'male' ? 'chip-male' : x === 'female' ? 'chip-female' : 'chip-other';
}

function makeChip(text, cls, bg) {
    const s = document.createElement('span');
    s.className = 'chip ' + cls;
    if (bg) s.style.background = bg;
    s.textContent = text;
    return s;
}

function fillDoctors() {
    ['assignedDoctor', 'repDoctor'].forEach((id) => {
        const sel = $(id);
        sel.innerHTML = '';
        const first = document.createElement('option');
        first.value = '';
        first.textContent = 'Select doctor...';
        sel.appendChild(first);
        DOCTORS.forEach((d) => {
            const opt = document.createElement('option');
            opt.value = d.name;
            opt.textContent = `${d.name} (${d.dept})`;
            sel.appendChild(opt);
        });
    });
}

function renderDoctorCards(counts) {
    const box = $('doctorCards');
    box.innerHTML = '';
    DOCTORS.forEach((d) => {
        const col = document.createElement('div');
        col.className = 'col-sm-6';
        const card = document.createElement('div');
        card.className = 'doc-card';
        card.style.color = d.color;
        card.style.background = d.color + '18';
        card.style.borderColor = d.color + '55';
        card.title = 'Show patients of ' + d.name;

        const av = document.createElement('div');
        av.className = 'doc-avatar';
        av.style.background = d.color;
        const icon = document.createElement('i');
        icon.className = 'bi ' + d.icon;
        av.appendChild(icon);

        const info = document.createElement('div');
        const nm = document.createElement('div');
        nm.className = 'doc-name';
        nm.style.color = '#243447';
        nm.textContent = d.name;
        const dp = document.createElement('div');
        dp.className = 'doc-dept';
        dp.textContent = d.dept;
        info.append(nm, dp);

        const cnt = document.createElement('div');
        cnt.className = 'doc-count';
        cnt.textContent = counts[d.name] || 0;

        card.append(av, info, cnt);
        card.onclick = () => showDoctorPatients(d.name);
        col.appendChild(card);
        box.appendChild(col);
    });
}

function renderCounts(counts) {
    const box = $('countsBox');
    box.innerHTML = '';
    const entries = Object.entries(counts);
    if (!entries.length) {
        box.textContent = 'No patients assigned yet.';
        return;
    }
    const max = Math.max(...entries.map((e) => e[1]));
    entries.forEach(([name, n]) => {
        const info = doctorInfo(name);
        const row = document.createElement('div');
        row.className = 'bar-row';
        const lbl = document.createElement('div');
        lbl.className = 'bar-label';
        lbl.textContent = name;
        const track = document.createElement('div');
        track.className = 'bar-track';
        const fill = document.createElement('div');
        fill.className = 'bar-fill';
        fill.style.background = info.color;
        fill.style.width = Math.round((n / max) * 100) + '%';
        track.appendChild(fill);
        const num = document.createElement('div');
        num.className = 'bar-num';
        num.textContent = n;
        row.append(lbl, track, num);
        box.appendChild(row);
    });
}

async function refreshCounts() {
    try {
        const counts = await request(`${API}/reports/doctor-count`);
        renderDoctorCards(counts);
        renderCounts(counts);
    } catch (e) { showAlert(e.message, 'danger'); }
}

function animateNum(el, target) {
    const start = Number(el.textContent) || 0;
    const steps = 20;
    let i = 0;
    const timer = setInterval(() => {
        i++;
        el.textContent = Math.round(start + (target - start) * (i / steps));
        if (i >= steps) clearInterval(timer);
    }, 25);
}

function updateStats() {
    animateNum($('statTotal'), allPatients.length);
    animateNum($('statToday'), allPatients.filter((p) => p.admissionDate === todayStr()).length);
    animateNum($('statDoctors'), DOCTORS.length);
    const avg = allPatients.length
        ? Math.round(allPatients.reduce((s, p) => s + p.age, 0) / allPatients.length) : 0;
    animateNum($('statAvg'), avg);
}

function renderPatients(list, title) {
    $('tableTitle').textContent = title;
    const body = $('patientBody');
    body.innerHTML = '';
    if (!list.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 8;
        td.className = 'text-center text-muted py-5';
        td.textContent = 'No patients found.';
        tr.appendChild(td);
        body.appendChild(tr);
        return;
    }
    list.forEach((p) => {
        const tr = document.createElement('tr');
        tr.style.boxShadow = 'inset 5px 0 0 ' + doctorInfo(p.assignedDoctor).color;

        const tdId = document.createElement('td');
        tdId.textContent = '#' + p.patientId;
        tr.appendChild(tdId);

        const tdName = document.createElement('td');
        const av = document.createElement('span');
        av.className = 'p-avatar';
        av.style.background = avatarColor(p.patientName);
        av.textContent = p.patientName.trim().charAt(0).toUpperCase();
        const nm = document.createElement('span');
        nm.className = 'fw-semibold';
        nm.textContent = p.patientName;
        tdName.append(av, nm);
        tr.appendChild(tdName);

        const tdAge = document.createElement('td');
        tdAge.textContent = p.age;
        tr.appendChild(tdAge);

        const tdG = document.createElement('td');
        tdG.appendChild(makeChip(p.gender, genderClass(p.gender)));
        tr.appendChild(tdG);

        const tdD = document.createElement('td');
        tdD.textContent = p.admissionDate;
        tr.appendChild(tdD);

        const tdA = document.createElement('td');
        tdA.appendChild(makeChip(p.ailment, 'chip-ailment'));
        tr.appendChild(tdA);

        const tdDoc = document.createElement('td');
        const info = doctorInfo(p.assignedDoctor);
        tdDoc.appendChild(makeChip(p.assignedDoctor, '', info.color));
        tr.appendChild(tdDoc);

        const actions = document.createElement('td');
        actions.className = 'text-end text-nowrap';
        const view = document.createElement('button');
        view.className = 'btn btn-sm btn-outline-info me-1';
        view.title = 'View';
        view.innerHTML = '<i class="bi bi-eye"></i>';
        view.onclick = () => openDetail(p);
        const edit = document.createElement('button');
        edit.className = 'btn btn-sm btn-outline-primary me-1';
        edit.title = 'Edit';
        edit.innerHTML = '<i class="bi bi-pencil-square"></i>';
        edit.onclick = () => openEdit(p);
        const del = document.createElement('button');
        del.className = 'btn btn-sm btn-outline-danger';
        del.title = 'Delete';
        del.innerHTML = '<i class="bi bi-trash3"></i>';
        del.onclick = () => openDelete(p);
        actions.append(view, edit, del);
        tr.appendChild(actions);

        body.appendChild(tr);
    });
}

async function loadAll() {
    try {
        allPatients = await request(API);
        renderPatients(allPatients, 'All Patients');
        updateStats();
        refreshCounts();
    } catch (e) { showAlert(e.message, 'danger'); }
}

function openDetail(p) {
    const body = $('detailBody');
    body.innerHTML = '';
    const top = document.createElement('div');
    top.className = 'detail-top';
    const av = document.createElement('div');
    av.className = 'detail-avatar';
    av.style.background = avatarColor(p.patientName);
    av.textContent = p.patientName.trim().charAt(0).toUpperCase();
    const t = document.createElement('div');
    const h = document.createElement('h5');
    h.className = 'mb-1';
    h.textContent = p.patientName;
    const idl = document.createElement('div');
    idl.className = 'text-muted';
    idl.textContent = 'Patient ID #' + p.patientId;
    t.append(h, idl);
    top.append(av, t);

    const grid = document.createElement('div');
    grid.className = 'detail-grid';
    const info = doctorInfo(p.assignedDoctor);
    [
        ['Age', p.age + ' years'],
        ['Gender', p.gender],
        ['Admission Date', p.admissionDate],
        ['Ailment', p.ailment],
        ['Assigned Doctor', p.assignedDoctor],
        ['Department', info.dept]
    ].forEach(([k, v]) => {
        const item = document.createElement('div');
        item.className = 'detail-item';
        const s = document.createElement('small');
        s.textContent = k;
        const sp = document.createElement('span');
        sp.textContent = v;
        item.append(s, sp);
        grid.appendChild(item);
    });
    body.append(top, grid);
    detailModal.show();
}

$('btnFind').onclick = async () => {
    const id = $('findId').value.trim();
    if (!id || Number(id) < 1) return showAlert('Enter a valid patient ID.', 'warning');
    try {
        openDetail(await request(`${API}/${id}`));
    } catch (e) { showAlert(e.message, 'danger'); }
};
$('findId').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnFind').click(); });

// ---- Gender: radio buttons ----
function getGender() {
    const r = document.querySelector('input[name="gender"]:checked');
    return r ? r.value : '';
}

function setGender(value) {
    document.querySelectorAll('input[name="gender"]').forEach((r) => {
        r.checked = (r.value === value);
    });
}

// ---- Admission date: works with Flatpickr (falls back to plain value) ----
function setDateValue(id, value) {
    const el = $(id);
    if (el._flatpickr) {
        if (value) el._flatpickr.setDate(value, true);
        else el._flatpickr.clear();
    } else {
        el.value = value || '';
    }
}

function clearForm() {
    $('patientForm').reset();
    $('patientForm').classList.remove('was-validated');
    $('patientId').value = '';
    setDateValue('admissionDate', '');
    ['patientName', 'age', 'ailment'].forEach((id) => $(id).setCustomValidity(''));
}

$('btnAdd').onclick = () => {
    clearForm();
    $('modalTitle').textContent = 'Add Patient';
    setDateValue('admissionDate', todayStr());
    patientModal.show();
};

function openEdit(p) {
    clearForm();
    $('modalTitle').textContent = 'Edit Patient #' + p.patientId;
    $('patientId').value = p.patientId;
    $('patientName').value = p.patientName;
    $('age').value = p.age;
    setGender(p.gender);
    setDateValue('admissionDate', p.admissionDate);
    $('ailment').value = p.ailment;
    if (![...$('assignedDoctor').options].some((o) => o.value === p.assignedDoctor)) {
        const extra = document.createElement('option');
        extra.value = p.assignedDoctor;
        extra.textContent = p.assignedDoctor;
        $('assignedDoctor').appendChild(extra);
    }
    $('assignedDoctor').value = p.assignedDoctor;
    patientModal.show();
}

// ---- Type checks for the patient form ----
function setCheck(input, ok, message) {
    input.setCustomValidity(ok ? '' : message);
    const fb = input.parentElement.querySelector('.invalid-feedback');
    if (fb && !ok) fb.textContent = message;
}

function runChecks() {
    const name = $('patientName').value.trim();
    const ailment = $('ailment').value.trim();
    const age = $('age').value;

    setCheck($('patientName'), /^[A-Za-z ]+$/.test(name),
        name ? 'Name must contain only letters and spaces.' : 'Patient name is required.');
    setCheck($('age'), /^\d+$/.test(age) && Number(age) >= 0 && Number(age) <= 120,
        'Age must be a whole number between 0 and 120.');
    setCheck($('ailment'), /[A-Za-z]/.test(ailment),
        ailment ? 'Ailment must contain letters, not only numbers.' : 'Ailment is required.');
}

// Name: digits and symbols are removed as the user types or pastes
$('patientName').addEventListener('input', () => {
    $('patientName').value = $('patientName').value.replace(/[^A-Za-z ]/g, '');
    runChecks();
});

// Age: block e, +, -, . in the number box
$('age').addEventListener('keydown', (e) => {
    if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault();
});
$('age').addEventListener('input', runChecks);
$('ailment').addEventListener('input', runChecks);
$('ailment').addEventListener('change', runChecks);

$('patientForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = ev.target;
    runChecks();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;
    const age = Number($('age').value);

    const payload = {
        patientName: $('patientName').value.trim(),
        age: age,
        gender: getGender(),
        admissionDate: $('admissionDate').value,
        ailment: $('ailment').value.trim(),
        assignedDoctor: $('assignedDoctor').value
    };
    const id = $('patientId').value;
    try {
        await request(id ? `${API}/${id}` : API, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        patientModal.hide();
        showAlert(id ? 'Patient updated successfully.' : 'Patient added successfully.');
        loadAll();
    } catch (e) { showAlert(e.message, 'danger'); }
});

// ---- Delete: always asks "Are you sure?" first ----
function openDelete(p) {
    deleteId = p.patientId;
    $('deleteText').textContent =
        `Are you sure you want to delete the record of "${p.patientName}" (ID ${p.patientId})? This cannot be undone.`;
    deleteModal.show();
}

$('btnConfirmDelete').onclick = async () => {
    try {
        await request(`${API}/${deleteId}`, { method: 'DELETE' });
        deleteModal.hide();
        showAlert('Patient deleted.');
        loadAll();
    } catch (e) { deleteModal.hide(); showAlert(e.message, 'danger'); }
};

function scrollToTable() {
    $('tableSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('btnDates').onclick = async () => {
    const s = $('repStart').value, e = $('repEnd').value;
    if (!s || !e) return showAlert('Pick both start and end dates.', 'warning');
    if (s > e) return showAlert('Start date must not be after end date.', 'warning');
    try {
        renderPatients(await request(`${API}/reports/admissions?start=${s}&end=${e}`),
            `Admitted between ${s} and ${e}`);
        scrollToTable();
    } catch (err) { showAlert(err.message, 'danger'); }
};

$('btnAilment').onclick = async () => {
    const a = $('repAilment').value.trim();
    if (!a) return showAlert('Enter an ailment keyword.', 'warning');
    try {
        renderPatients(await request(`${API}/reports/ailment?ailment=${encodeURIComponent(a)}`),
            `Ailment contains "${a}"`);
        scrollToTable();
    } catch (err) { showAlert(err.message, 'danger'); }
};

async function showDoctorPatients(name) {
    try {
        renderPatients(await request(`${API}/reports/doctor?doctor=${encodeURIComponent(name)}`),
            `Patients of ${name}`);
        scrollToTable();
    } catch (err) { showAlert(err.message, 'danger'); }
}

$('btnDoctor').onclick = () => {
    const d = $('repDoctor').value.trim();
    if (!d) return showAlert('Select a doctor.', 'warning');
    showDoctorPatients(d);
};

$('btnReset').onclick = () => loadAll();

$('todayText').textContent = new Date().toLocaleDateString('en-IN',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
fillDoctors();
loadAll();