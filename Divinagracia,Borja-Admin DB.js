// Divinagracia,Borja-Admin DB.js

// ========== SIDEBAR OVERLAY ==========
var overlayEl = document.createElement('div');
overlayEl.className = 'sidebar-overlay';
document.body.appendChild(overlayEl);

// ========== SIDEBAR TOGGLE ==========
var sidebar     = document.getElementById('sidebar');
var mainContent = document.getElementById('mainContent');
var hamMenu     = document.getElementById('hamMenu');

hamMenu.addEventListener('click', function () {
    var isClosed = sidebar.classList.toggle('closed');
    mainContent.classList.toggle('shifted', !isClosed);
});

// ========== NAVIGATION ==========
var navItems = document.querySelectorAll('.nav-item[data-page]');
var pages    = document.querySelectorAll('.page');

navItems.forEach(function (item) {
    item.addEventListener('click', function (e) {
        e.preventDefault();
        var targetPage = item.getAttribute('data-page');

        navItems.forEach(function (n) { n.classList.remove('active'); });
        item.classList.add('active');

        pages.forEach(function (p) { p.classList.remove('active'); });
        var target = document.getElementById('page-' + targetPage);
        if (target) target.classList.add('active');

        if (targetPage === 'violation-history') renderViolationHistory();
        if (targetPage === 'registration')      renderOfficers();
    });
});

// ========== LOGOUT ==========
function handleLogout(e) {
    e.preventDefault();
    if (confirm('Are you sure you want to log out?')) {
        window.location.href = 'MANCELITA-First Page.html';
    }
}

// ========== VIOLATION HISTORY — reads from localStorage ==========
function renderViolationHistory() {
    var violations = JSON.parse(localStorage.getItem('vt_violations') || '[]');
    var tbody      = document.getElementById('violationTableBody');
    if (!tbody) return;

    if (!violations.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No violations recorded yet.</td></tr>';
        return;
    }

    // Newest first
    var sorted = violations.slice().reverse();

    tbody.innerHTML = sorted.map(function (v) {
        return '<tr' +
            ' data-name="'          + escHtml(v.studentName || '') + '"' +
            ' data-grade-section="' + escHtml((v.grade || '') + '-' + (v.section || '').toUpperCase()) + '"' +
            ' data-reason="'        + escHtml(v.reason || 'No reason provided') + '"' +
            ' data-issued-by="'     + escHtml(v.submitterName || v.submittedBy || '—') + '"' +
            ' data-record-id="'     + escHtml(v.recordId || '') + '">' +
            '<td>' + escHtml(v.id        || '') + '</td>' +
            '<td>' + escHtml(v.strand    || '') + '</td>' +
            '<td>' + escHtml(v.violation || '') + '</td>' +
            '<td>' + escHtml(v.date      || '') + '</td>' +
            '<td><button class="btn-view" onclick="viewDetails(this)">VIEW</button></td>' +
            '</tr>';
    }).join('');
}

// ========== HELPER ==========
function escHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ========== VIOLATION DETAILS MODAL ==========
function openModal()  { document.getElementById('modalOverlay').classList.add('show'); }
function closeModal() { document.getElementById('modalOverlay').classList.remove('show'); }

document.getElementById('modalOverlay').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
});

function viewDetails(btn) {
    var row   = btn.closest('tr');
    var cells = row.querySelectorAll('td');

    document.getElementById('mStudentId').textContent    = cells[0].textContent.trim();
    document.getElementById('mName').textContent         = row.getAttribute('data-name')          || '—';
    document.getElementById('mGradeSection').textContent = row.getAttribute('data-grade-section') || '—';
    document.getElementById('mStrand').textContent       = cells[1].textContent.trim();
    document.getElementById('mViolation').textContent    = cells[2].textContent.trim();
    document.getElementById('mReason').textContent       = row.getAttribute('data-reason')        || '—';
    document.getElementById('mIssuedBy').textContent     = row.getAttribute('data-issued-by')     || '—';
    document.getElementById('mDateIssued').textContent   = cells[3].textContent.trim();

    document.getElementById('modalOverlay').setAttribute('data-record-id', row.getAttribute('data-record-id') || '');
    openModal();
}

function recordViolation() {
    var recordId = document.getElementById('modalOverlay').getAttribute('data-record-id');
    if (!recordId) { closeModal(); return; }

    // 1. Get all violations
    var allViolations = JSON.parse(localStorage.getItem('vt_violations') || '[]');

    // 2. Find the violation being recorded
    var target = allViolations.find(function (v) { return v.recordId === recordId; });
    if (!target) { closeModal(); return; }

    // 3. Remove it from vt_violations (Violation History)
    var remaining = allViolations.filter(function (v) { return v.recordId !== recordId; });
    localStorage.setItem('vt_violations', JSON.stringify(remaining));

    // 4. Save it to vt_student_records (Student Records), mark as Recorded
    var studentRecords = JSON.parse(localStorage.getItem('vt_student_records') || '[]');
    target.status     = 'Recorded';
    target.recordedAt = new Date().toLocaleDateString('en-PH');
    studentRecords.push(target);
    localStorage.setItem('vt_student_records', JSON.stringify(studentRecords));

    // 5. Refresh the Violation History table
    closeModal();
    renderViolationHistory();
}

// ========== STUDENT RECORDS ==========
var currentStudent    = {};
var studentViolations = [];

function handleStudentSearch(e) {
    e.preventDefault();

    currentStudent = {
        name   : document.getElementById('srName').value.trim(),
        id     : document.getElementById('srId').value.trim(),
        grade  : document.getElementById('srGrade').value.trim(),
        strand : document.getElementById('srStrand').value.trim(),
        section: document.getElementById('srSection').value.trim()
    };

    document.getElementById('srProfileName').textContent = currentStudent.name.toUpperCase();
    document.getElementById('srProfileId').textContent   = currentStudent.id;
    document.getElementById('srProfileCard').style.display = 'flex';
}

// ========== STUDENT PROFILE MODAL ==========
function openProfileModal() {
    var gradeRaw = currentStudent.grade ? currentStudent.grade.toUpperCase() : '';
    var gradeDisplay = gradeRaw
        .replace('GRADE 12', 'GRADE TWELVE')
        .replace('GRADE 11', 'GRADE ELEVEN');

    document.getElementById('pmName').textContent    = currentStudent.name    ? currentStudent.name.toUpperCase()    : '';
    document.getElementById('pmId').textContent      = currentStudent.id      || '';
    document.getElementById('pmGrade').textContent   = gradeDisplay;
    document.getElementById('pmStrand').textContent  = currentStudent.strand  ? currentStudent.strand.toUpperCase()  : '';
    document.getElementById('pmSection').textContent = currentStudent.section ? currentStudent.section.toUpperCase() : '';

    // Load this student's RECORDED violations from Student Records
    var all = JSON.parse(localStorage.getItem('vt_student_records') || '[]');
    studentViolations = all.filter(function (v) { return v.id === currentStudent.id; });

    renderViolationLists();
    document.getElementById('profileModalOverlay').classList.add('show');
}

function renderViolationLists() {
    var total   = studentViolations.length;
    // NOT YET HANDLED = status is 'Recorded' (moved from violation history but not yet handled)
    var pending = studentViolations.filter(function (v) { return v.status === 'Recorded'; });
    // HANDLED = status is 'handled' (admin filled in handle modal)
    var handled = studentViolations.filter(function (v) { return v.status === 'handled'; });

    document.getElementById('pvViolationCount').textContent = total;

    var escMsg = document.getElementById('pvEscalationMsg');
    var escBar = document.getElementById('pvEscalationBar');
    if (total >= 3) {
        escMsg.textContent   = '⚠ STUDENT REACHED ' + total + ' VIOLATIONS - REQUIRES ESCALATION';
        escBar.style.display = 'block';
    } else {
        escMsg.textContent   = '';
        escBar.style.display = 'none';
    }

    // NOT YET HANDLED column
    var uList = document.getElementById('pvUnhandledList');
    if (!pending.length) {
        uList.innerHTML = '<p style="color:rgba(255,255,255,0.5);font-size:12px;padding:8px">No pending violations.</p>';
    } else {
        uList.innerHTML = pending.map(function (v) {
            var realIdx = studentViolations.indexOf(v);
            return '<div class="pv-item">' +
                '<span class="pv-item-name">' + escHtml(v.violation) + '</span>' +
                '<span class="pv-item-date">' + escHtml(v.date) + '</span>' +
                '<button class="pv-handle-btn" onclick="openHandleModal(' + realIdx + ')">HANDLE</button>' +
                '</div>';
        }).join('');
    }

    // HANDLED / COMPLETED column — matches image layout exactly
    var hList = document.getElementById('pvHandledList');
    if (!handled.length) {
        hList.innerHTML = '<p style="color:rgba(255,255,255,0.5);font-size:12px;padding:8px">No handled violations yet.</p>';
    } else {
        hList.innerHTML = handled.map(function (v) {
            return '<div class="pv-item" style="align-items:flex-start;flex-direction:column;gap:6px;">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;width:100%;">' +
                    '<span class="pv-item-name" style="font-weight:700;">' + escHtml(v.violation) + '</span>' +
                    '<span style="display:flex;align-items:center;gap:8px;">' +
                        '<span class="pv-item-date">' + escHtml(v.date) + '</span>' +
                        '<span class="pv-check" style="color:#48c774;font-size:20px;">✔</span>' +
                    '</span>' +
                '</div>' +
                '<div class="pv-handled-details" style="width:100%;margin-top:4px;">' +
                    '<div class="pv-detail-row"><span class="pv-dl">Action Taken:</span><span class="pv-dv">' + escHtml(v.actionTaken || '') + '</span></div>' +
                    '<div class="pv-detail-row"><span class="pv-dl">Resolved:</span><span class="pv-dv">'     + escHtml(v.resolved    || '') + '</span></div>' +
                    '<div class="pv-detail-row"><span class="pv-dl">Handled by:</span><span class="pv-dv">'   + escHtml(v.handledBy   || '') + '</span></div>' +
                '</div>' +
                '</div>';
        }).join('');
    }
}

function closeProfileModal() {
    document.getElementById('profileModalOverlay').classList.remove('show');
}

document.getElementById('profileModalOverlay').addEventListener('click', function (e) {
    if (e.target === this) closeProfileModal();
});

// ========== HANDLE MODAL ==========
var currentHandleIdx = -1;

function openHandleModal(idx) {
    currentHandleIdx = idx;
    var v = studentViolations[idx];
    document.getElementById('hvViolation').textContent = v.violation + ' — ' + v.date;
    document.getElementById('hvAction').value    = '';
    document.getElementById('hvHandledBy').value = '';
    document.getElementById('hvMonth').value     = '';

    var daySel = document.getElementById('hvDay');
    daySel.innerHTML = '<option value="">Day</option>';
    for (var d = 1; d <= 31; d++) {
        var opt = document.createElement('option');
        opt.value = d < 10 ? '0' + d : '' + d;
        opt.textContent = d;
        daySel.appendChild(opt);
    }

    var yearSel = document.getElementById('hvYear');
    yearSel.innerHTML = '<option value="">Year</option>';
    var curYear = new Date().getFullYear();
    for (var y = curYear; y >= curYear - 5; y--) {
        var yOpt = document.createElement('option');
        yOpt.value = y; yOpt.textContent = y;
        yearSel.appendChild(yOpt);
    }

    document.getElementById('handleModalOverlay').classList.add('show');
}

function closeHandleModal() {
    document.getElementById('handleModalOverlay').classList.remove('show');
    currentHandleIdx = -1;
}

document.getElementById('handleModalOverlay').addEventListener('click', function (e) {
    if (e.target === this) closeHandleModal();
});

function confirmHandle() {
    if (currentHandleIdx === -1) return;

    var action    = document.getElementById('hvAction').value;
    var month     = document.getElementById('hvMonth').value;
    var day       = document.getElementById('hvDay').value;
    var year      = document.getElementById('hvYear').value;
    var handledBy = document.getElementById('hvHandledBy').value.trim();

    if (!action || !month || !day || !year || !handledBy) {
        alert('Please fill in all fields.');
        return;
    }

    // Update in the local array
    studentViolations[currentHandleIdx].status      = 'handled';
    studentViolations[currentHandleIdx].actionTaken = action;
    studentViolations[currentHandleIdx].resolved    = day + '/' + month + '/' + year;
    studentViolations[currentHandleIdx].handledBy   = handledBy;

    // Save updated violation back to vt_student_records
    var allRecords = JSON.parse(localStorage.getItem('vt_student_records') || '[]');
    var targetId   = studentViolations[currentHandleIdx].recordId;
    var idx        = allRecords.findIndex(function (v) { return v.recordId === targetId; });
    if (idx !== -1) {
        allRecords[idx] = studentViolations[currentHandleIdx];
        localStorage.setItem('vt_student_records', JSON.stringify(allRecords));
    }

    closeHandleModal();
    renderViolationLists();
}

// ========== OFFICER REGISTRATION — reads from localStorage ==========
function renderOfficers() {
    var officers   = JSON.parse(localStorage.getItem('vt_officers')   || '[]');
    var violations = JSON.parse(localStorage.getItem('vt_violations') || '[]');
    var q          = (document.getElementById('officerSearch') ? document.getElementById('officerSearch').value : '').toLowerCase();

    if (q) {
        officers = officers.filter(function (o) {
            return (o.username + (o.name || '') + (o.position || '')).toLowerCase().indexOf(q) !== -1;
        });
    }

    var tbody = document.getElementById('officersBody');
    if (!tbody) return;

    if (!officers.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No officers registered yet.</td></tr>';
        return;
    }

    tbody.innerHTML = officers.map(function (o) {
        var count = violations.filter(function (v) { return v.submittedBy === o.username; }).length;
        return '<tr>' +
            '<td>' + escHtml(o.username)          + '</td>' +
            '<td>' + escHtml(o.name       || '—') + '</td>' +
            '<td>' + escHtml(o.position   || '—') + '</td>' +
            '<td>' + escHtml(o.registered || '—') + '</td>' +
            '<td style="font-weight:bold;color:#f1c40f">' + count + '</td>' +
            '<td><button class="delete-btn" onclick="removeOfficer(\'' + escHtml(o.username) + '\')">Remove</button></td>' +
            '</tr>';
    }).join('');
}

function removeOfficer(username) {
    if (!confirm('Remove officer "' + username + '"?')) return;
    var officers = JSON.parse(localStorage.getItem('vt_officers') || '[]');
    officers = officers.filter(function (o) { return o.username !== username; });
    localStorage.setItem('vt_officers', JSON.stringify(officers));
    renderOfficers();
}

// ========== INIT ==========
window.addEventListener('DOMContentLoaded', function () {
    renderViolationHistory();
    renderOfficers();
});