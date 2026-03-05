// Guest DB.js

// ── Auth guard ──
var session = JSON.parse(sessionStorage.getItem('vt_session') || 'null');
if (!session || session.role !== 'officer') {
    window.location.href = 'TABLADA LP.html';
}

// ── Sidebar user info ──
document.getElementById('sidebarName').textContent = session.name || session.username;
document.getElementById('sidebarPos').textContent  = session.position || 'Class Officer';

// ── Set today's date default ──
document.getElementById('violationDate').valueAsDate = new Date();

// ── 1. Sidebar Toggle ──
var sidebar   = document.getElementById('sidebar');
var hamToggle = document.getElementById('ham-toggle');
hamToggle.addEventListener('click', function () {
    sidebar.classList.toggle('closed');
});

// ── 2. Section switching ──
function showSection(name) {
    document.querySelectorAll('.section').forEach(function (s) { s.classList.remove('active'); });
    document.querySelectorAll('.side-btn').forEach(function (b) { b.classList.remove('active'); });
    document.getElementById('section-' + name).classList.add('active');
    var btn = document.getElementById('btn-' + name);
    if (btn) btn.classList.add('active');
    if (name === 'myRecords') renderMyRecords();
}

// ── 3. ID Number Formatting 00-000000 ──
var idInput = document.getElementById('idNumber');
idInput.addEventListener('input', function () {
    var v = idInput.value.replace(/[^0-9]/g, '');
    if (v.length > 2) v = v.substring(0, 2) + '-' + v.substring(2, 8);
    idInput.value = v;
    updateProfile();
});

// ── 4. Dropdown setup ──
function setupDropdown(inputId, listId) {
    var input = document.getElementById(inputId);
    var list  = document.getElementById(listId);
    input.addEventListener('click', function (e) {
        e.stopPropagation();
        list.style.display = list.style.display === 'block' ? 'none' : 'block';
    });
    list.querySelectorAll('.dropdown-item').forEach(function (item) {
        item.addEventListener('click', function () {
            input.value = item.textContent;
            list.style.display = 'none';
            updateProfile();
        });
    });
}

setupDropdown('strandInput',    'strandList');
setupDropdown('gradeInput',     'gradeList');
setupDropdown('violationInput', 'violationList');

document.addEventListener('click', function () {
    ['strandList','gradeList','violationList'].forEach(function (id) {
        document.getElementById(id).style.display = 'none';
    });
});

['studentName','sectionInput','studentReason','violationDate'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', updateProfile);
    if (el) el.addEventListener('change', updateProfile);
});

// ── 5. Live Student Profile Preview ──
function updateProfile() {
    var id        = document.getElementById('idNumber').value;
    var grade     = document.getElementById('gradeInput').value;
    var strand    = document.getElementById('strandInput').value;
    var violation = document.getElementById('violationInput').value;
    var date      = document.getElementById('violationDate').value;

    document.getElementById('pf-id').value        = id || '—';
    document.getElementById('pf-grade').value     = grade || '—';
    document.getElementById('pf-strand').value    = strand || '—';
    document.getElementById('pf-violation').value = violation || '—';
    document.getElementById('pf-date').value      = date || '—';

    if (id && id.length >= 7) {
        var all   = JSON.parse(localStorage.getItem('vt_violations') || '[]');
        var count = all.filter(function (v) { return v.id === id; }).length + 1;

        document.getElementById('pf-count').value = count + ' violation(s)';

        var conseqEl = document.getElementById('pf-consequence');
        conseqEl.className = 'pf-input';
        if (count >= 3) {
            conseqEl.value = 'Refer to Guidance';
            conseqEl.classList.add('consequence-red');
        } else if (count === 2) {
            conseqEl.value = 'Written Warning';
            conseqEl.classList.add('consequence-orange');
        } else {
            conseqEl.value = 'Verbal Reminder';
            conseqEl.classList.add('consequence-yellow');
        }
    } else {
        document.getElementById('pf-count').value       = '—';
        document.getElementById('pf-consequence').value = '—';
        document.getElementById('pf-consequence').className = 'pf-input';
    }
}

// ── 6. Form Submit → save to localStorage ──
document.getElementById('violationForm').addEventListener('submit', function (e) {
    e.preventDefault();

    var violations = JSON.parse(localStorage.getItem('vt_violations') || '[]');

    violations.push({
        id           : document.getElementById('idNumber').value,
        studentName  : document.getElementById('studentName').value.trim(),
        strand       : document.getElementById('strandInput').value,
        grade        : document.getElementById('gradeInput').value,
        section      : document.getElementById('sectionInput').value.trim(),
        violation    : document.getElementById('violationInput').value,
        reason       : document.getElementById('studentReason').value.trim(),
        date         : document.getElementById('violationDate').value,
        submittedBy  : session.username,
        submitterName: session.name,
        status       : 'Pending',
        recordId     : 'VR' + Date.now()
    });

    localStorage.setItem('vt_violations', JSON.stringify(violations));

    // Reset form
    this.reset();
    document.getElementById('violationDate').valueAsDate = new Date();
    ['strandInput', 'gradeInput', 'violationInput'].forEach(function (id) {
        document.getElementById(id).value = '';
    });
    ['pf-id','pf-grade','pf-strand','pf-violation','pf-date','pf-count','pf-consequence'].forEach(function (id) {
        document.getElementById(id).value = '—';
        document.getElementById(id).className = 'pf-input';
    });

    showToast('✅ Violation submitted successfully!');
});

// ── 7. Toast ──
function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 3000);
}

// ── 8. Render My Records ──
function renderMyRecords() {
    var all  = JSON.parse(localStorage.getItem('vt_violations') || '[]');
    var mine = all.filter(function (v) { return v.submittedBy === session.username; });

    var q = (document.getElementById('searchInput').value || '').toLowerCase();
    if (q) {
        mine = mine.filter(function (v) {
            return (v.id + v.studentName + v.violation).toLowerCase().includes(q);
        });
    }

    // Newest first
    mine.reverse();

    var tbody = document.getElementById('myTableBody');
    if (!mine.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No records found.</td></tr>';
        return;
    }

    tbody.innerHTML = mine.map(function (v) {
        return '<tr>' +
            '<td>' + v.id          + '</td>' +
            '<td>' + v.studentName + '</td>' +
            '<td>' + v.strand      + '</td>' +
            '<td>' + v.violation   + '</td>' +
            '<td>' + v.date        + '</td>' +
            '<td><span class="badge badge-' + v.status.toLowerCase() + '">' + v.status + '</span></td>' +
            '</tr>';
    }).join('');
}

function searchRecords() { renderMyRecords(); }

// ── 9. Logout ──
function logout() {
    sessionStorage.removeItem('vt_session');
    window.location.href = 'MANCELITA-First Page.html';
}