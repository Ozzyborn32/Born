// Alducente,Badayos-Admin Page.js

// Sidebar toggle
var hamMenu = document.getElementById('ham-menu');
var sidebar = document.getElementById('sidebar');
hamMenu.addEventListener('click', function () {
    sidebar.classList.toggle('closed');
});

// Load record from sessionStorage (set when clicking View Details)
var record = JSON.parse(sessionStorage.getItem('vt_viewRecord') || 'null');

if (record) {
    document.getElementById('r-id').textContent        = record.id;
    document.getElementById('r-name').textContent      = record.studentName;
    document.getElementById('r-grade').textContent     = (record.grade || '') + ' - ' + (record.section || '');
    document.getElementById('r-strand').textContent    = record.strand;
    document.getElementById('r-violation').textContent = record.violation;
    document.getElementById('r-reason').textContent    = record.reason || '—';
    document.getElementById('r-issuedBy').textContent  = record.submitterName || record.submittedBy;
    document.getElementById('r-date').textContent      = record.date;
    document.getElementById('r-status').textContent    = record.status;
} else {
    document.getElementById('recordCard').innerHTML = '<p style="color:rgba(255,255,255,0.6);font-style:italic">No record selected. Please go back to Violation History.</p>';
}

function logout() {
    sessionStorage.removeItem('vt_session');
    window.location.href = 'MANCELITA-First Page.html';
}
