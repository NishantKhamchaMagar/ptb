const API_BASE = 'http://localhost:3001/api';  // Points to API on port 3001

let students = [];

async function fetchStudents() {
    const res = await fetch(`${API_BASE}/students`);
    students = await res.json();
    renderTable();
    updateStats();
}

function renderTable() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filtered = students.filter(s => 
        s.firstName.toLowerCase().includes(searchTerm) ||
        s.lastName.toLowerCase().includes(searchTerm) ||
        s.email.toLowerCase().includes(searchTerm) ||
        s.course.toLowerCase().includes(searchTerm)
    );
    
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = filtered.map(s => `
        <tr>
            <td>${s.id}</td>
            <td>${s.firstName}</td>
            <td>${s.lastName}</td>
            <td>${s.email}</td>
            <td>${s.course}</td>
            <td>${s.year}</td>
            <td>${s.gpa}</td>
            <td class="status-${s.status}">${s.status}</td>
            <td>
                <button class="btn-edit" onclick="editStudent(${s.id})">Edit</button>
                <button class="btn-delete" onclick="deleteStudent(${s.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function updateStats() {
    document.getElementById('totalCount').innerText = students.length;
    const avg = (students.reduce((sum, s) => sum + s.gpa, 0) / students.length).toFixed(2);
    document.getElementById('avgGpa').innerText = avg;
}

async function deleteStudent(id) {
    if (confirm('Are you sure?')) {
        await fetch(`${API_BASE}/students/${id}`, { method: 'DELETE' });
        fetchStudents();
    }
}

function editStudent(id) {
    const student = students.find(s => s.id === id);
    document.getElementById('modalTitle').innerText = 'Edit Student';
    document.getElementById('studentId').value = student.id;
    document.getElementById('firstName').value = student.firstName;
    document.getElementById('lastName').value = student.lastName;
    document.getElementById('email').value = student.email;
    document.getElementById('course').value = student.course;
    document.getElementById('year').value = student.year;
    document.getElementById('gpa').value = student.gpa;
    document.getElementById('status').value = student.status;
    document.getElementById('studentModal').style.display = 'flex';
}

document.getElementById('addStudentBtn').onclick = () => {
    document.getElementById('modalTitle').innerText = 'Add Student';
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('studentModal').style.display = 'flex';
};

document.getElementById('studentForm').onsubmit = async (e) => {
    e.preventDefault();
    const id = document.getElementById('studentId').value;
    const student = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        course: document.getElementById('course').value,
        year: parseInt(document.getElementById('year').value),
        gpa: parseFloat(document.getElementById('gpa').value),
        status: document.getElementById('status').value
    };
    
    if (id) {
        await fetch(`${API_BASE}/students/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(student) });
    } else {
        await fetch(`${API_BASE}/students`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(student) });
    }
    document.getElementById('studentModal').style.display = 'none';
    fetchStudents();
};

document.querySelector('.close').onclick = () => document.getElementById('studentModal').style.display = 'none';
document.getElementById('searchInput').oninput = () => renderTable();

fetchStudents();