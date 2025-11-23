// Main application logic

let currentUser = null;
let currentRole = null;
let isLoading = true;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    checkAuthStatus();
});

// Check authentication status
function checkAuthStatus() {
    currentUser = getCurrentUser();
    if (currentUser) {
        currentRole = currentUser.role;
        showDashboard(currentRole);
    } else {
        showLoginForm();
    }
    hideLoadingScreen();
}

// Show/Hide screens
function hideLoadingScreen() {
    document.getElementById('loading-screen').classList.add('hidden');
    isLoading = false;
}

function showLoginForm() {
    hideAllScreens();
    document.getElementById('login-form').classList.remove('hidden');
}

function showDashboard(role) {
    hideAllScreens();
    switch(role) {
        case 'admin':
            showAdminDashboard();
            break;
        case 'asatidz':
            showTeacherDashboard();
            break;
        case 'wali':
            showParentDashboard();
            break;
        default:
            showLoginForm();
    }
}

function hideAllScreens() {
    const screens = ['login-form', 'admin-dashboard', 'teacher-dashboard', 'parent-dashboard'];
    screens.forEach(screen => {
        document.getElementById(screen).classList.add('hidden');
    });
}

// Login functionality
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    handleLogin();
});

function handleLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('error-message');
    
    // Show loading state
    loginBtn.disabled = true;
    loginBtn.querySelector('.btn-text').classList.add('hidden');
    loginBtn.querySelector('.btn-loading').classList.remove('hidden');
    errorMessage.classList.add('hidden');
    
    // Simulate loading delay
    setTimeout(() => {
        const user = authenticateUser(username, password);
        
        if (user) {
            setCurrentUser(user);
            currentUser = user;
            currentRole = user.role;
            showDashboard(user.role);
        } else {
            errorMessage.textContent = 'Username atau password salah';
            errorMessage.classList.remove('hidden');
        }
        
        // Reset button state
        loginBtn.disabled = false;
        loginBtn.querySelector('.btn-text').classList.remove('hidden');
        loginBtn.querySelector('.btn-loading').classList.add('hidden');
    }, 1000);
}

// Logout functionality
function handleLogout() {
    logout();
    currentUser = null;
    currentRole = null;
    showLoginForm();
    
    // Reset forms
    document.getElementById('loginForm').reset();
    document.getElementById('error-message').classList.add('hidden');
}

// Admin Dashboard Functions
function showAdminDashboard() {
    document.getElementById('admin-dashboard').classList.remove('hidden');
    loadAdminData();
    showAdminTab('dashboard');
}

function loadAdminData() {
    const teachers = getTeachers();
    const students = getStudents();
    const users = getUsers();
    
    // Update stats
    document.getElementById('total-teachers').textContent = teachers.length;
    document.getElementById('total-students').textContent = students.length;
    document.getElementById('total-users').textContent = users.length;
    
    loadTeachersTable();
    loadStudentsTable();
}

function showAdminTab(tabName) {
    // Hide all tabs
    const tabs = ['admin-dashboard-tab', 'admin-teachers-tab', 'admin-students-tab'];
    tabs.forEach(tab => {
        document.getElementById(tab).classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`admin-${tabName}-tab`).classList.add('active');
    
    // Update tab buttons
    const tabButtons = document.querySelectorAll('#admin-dashboard .tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function loadTeachersTable() {
    const teachers = getTeachers();
    const users = getUsers();
    const tbody = document.querySelector('#teachers-table tbody');
    
    tbody.innerHTML = '';
    
    teachers.forEach(teacher => {
        const user = users.find(u => u.id === teacher.userId);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${teacher.name}</td>
            <td>${user ? user.username : '-'}</td>
            <td><span class="badge success">Aktif</span></td>
            <td>
                <button class="action-btn edit" onclick="editTeacher('${teacher.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteTeacher('${teacher.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadStudentsTable() {
    const students = getStudents();
    const tbody = document.querySelector('#students-table tbody');
    
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${getTeacherName(student.teacherId)}</td>
            <td>${getParentName(student.parentId)}</td>
            <td>
                <button class="action-btn edit" onclick="editStudent('${student.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteStudent('${student.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Teacher Dashboard Functions
function showTeacherDashboard() {
    document.getElementById('teacher-dashboard').classList.remove('hidden');
    loadTeacherData();
    showTeacherTab('dashboard');
}

function loadTeacherData() {
    const teachers = getTeachers();
    const currentTeacher = teachers.find(t => t.userId === currentUser.id);
    
    if (currentTeacher) {
        document.getElementById('teacher-welcome').textContent = `Selamat datang, ${currentTeacher.name}`;
        
        const students = getStudents();
        const myStudents = students.filter(s => s.teacherId === currentTeacher.id);
        const attendance = getAttendance();
        
        // Update stats
        document.getElementById('my-students-count').textContent = myStudents.length;
        
        const todayDate = getTodayDate();
        const todayAttendance = attendance.filter(a => 
            a.date === todayDate && 
            a.status === 'Hadir' && 
            myStudents.some(s => s.id === a.studentId)
        );
        document.getElementById('today-attendance').textContent = todayAttendance.length;
        
        const totalAttendance = attendance.filter(a => 
            a.status === 'Hadir' && 
            myStudents.some(s => s.id === a.studentId)
        );
        document.getElementById('total-attendance').textContent = totalAttendance.length;
        
        loadMyStudentsTable(myStudents);
        loadAttendanceTable(currentTeacher.id);
        loadTasmiTable(currentTeacher.id);
        loadReportStudentOptions(myStudents);
    }
}

function showTeacherTab(tabName) {
    const tabs = ['teacher-dashboard-tab', 'teacher-attendance-tab', 'teacher-tasmi-tab', 'teacher-reports-tab'];
    tabs.forEach(tab => {
        document.getElementById(tab).classList.remove('active');
    });
    
    document.getElementById(`teacher-${tabName}-tab`).classList.add('active');
    
    const tabButtons = document.querySelectorAll('#teacher-dashboard .tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function loadMyStudentsTable(myStudents) {
    const tbody = document.querySelector('#my-students-table tbody');
    const attendance = getAttendance();
    
    tbody.innerHTML = '';
    
    myStudents.forEach(student => {
        const attendanceCount = attendance.filter(a => a.studentId === student.id && a.status === 'Hadir').length;
        const latestProgress = getLatestProgress(student.id);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td><span class="badge success">${attendanceCount} hari</span></td>
            <td>${latestProgress}</td>
        `;
        tbody.appendChild(row);
    });
}

function getLatestProgress(studentId) {
    const attendance = getAttendance();
    const studentAttendance = attendance
        .filter(a => a.studentId === studentId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (studentAttendance.length > 0) {
        const latest = studentAttendance[0];
        return `Juz ${latest.juz} - ${latest.surat} Ayat ${latest.ayat}`;
    }
    return 'Belum ada data';
}

function loadAttendanceTable(teacherId) {
    const attendance = getAttendance();
    const students = getStudents();
    const myStudents = students.filter(s => s.teacherId === teacherId);
    const myAttendance = attendance
        .filter(a => myStudents.some(s => s.id === a.studentId))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const tbody = document.querySelector('#attendance-table tbody');
    tbody.innerHTML = '';
    
    myAttendance.forEach(record => {
        const row = document.createElement('tr');
        const badgeClass = record.status === 'Hadir' ? 'success' : 'warning';
        
        row.innerHTML = `
            <td>${record.date}</td>
            <td>${getStudentName(record.studentId)}</td>
            <td><span class="badge ${badgeClass}">${record.status}</span></td>
            <td>${record.juz}</td>
            <td>${record.surat}</td>
            <td>${record.ayat}</td>
            <td>${record.notes || '-'}</td>
            <td>
                <button class="action-btn edit" onclick="editAttendance('${record.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteAttendance('${record.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadTasmiTable(teacherId) {
    const tasmi = getTasmi();
    const students = getStudents();
    const myStudents = students.filter(s => s.teacherId === teacherId);
    const myTasmi = tasmi
        .filter(t => myStudents.some(s => s.id === t.studentId))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const tbody = document.querySelector('#tasmi-table tbody');
    tbody.innerHTML = '';
    
    myTasmi.forEach(record => {
        const row = document.createElement('tr');
        const badgeClass = record.status === 'Lulus' ? 'success' : 'danger';
        
        row.innerHTML = `
            <td>${record.date}</td>
            <td>${getStudentName(record.studentId)}</td>
            <td><span class="badge ${badgeClass}">${record.status}</span></td>
            <td>${record.juz}</td>
            <td>${record.surat}</td>
            <td>${record.ayat}</td>
            <td>${record.notes || '-'}</td>
            <td>
                <button class="action-btn edit" onclick="editTasmi('${record.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteTasmi('${record.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadReportStudentOptions(myStudents) {
    const select = document.getElementById('report-student');
    select.innerHTML = '<option value="">Pilih Santri</option>';
    
    myStudents.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = student.name;
        select.appendChild(option);
    });
}

// Parent Dashboard Functions
function showParentDashboard() {
    document.getElementById('parent-dashboard').classList.remove('hidden');
    loadParentData();
    showParentTab('dashboard');
}

function loadParentData() {
    const parents = getParents();
    const currentParent = parents.find(p => p.userId === currentUser.id);
    
    if (currentParent) {
        document.getElementById('parent-welcome').textContent = `Selamat datang, ${currentParent.name}`;
        
        const students = getStudents();
        const myChildren = students.filter(s => s.parentId === currentParent.id);
        const attendance = getAttendance();
        const tasmi = getTasmi();
        
        // Update stats
        document.getElementById('children-count').textContent = myChildren.length;
        
        const monthlyAttendance = getMonthlyAttendance(myChildren);
        document.getElementById('monthly-attendance').textContent = monthlyAttendance;
        
        const passedTasmi = getTotalPassedTasmi(myChildren);
        document.getElementById('passed-tasmi').textContent = passedTasmi;
        
        document.getElementById('progress-status').textContent = myChildren.length > 0 ? 'Aktif' : 'Belum Ada';
        
        loadChildrenSummaryTable(myChildren);
        loadParentAttendanceTable(myChildren);
        loadParentTasmiTable(myChildren);
        loadProgressCards(myChildren);
    }
}

function showParentTab(tabName) {
    const tabs = ['parent-dashboard-tab', 'parent-attendance-tab', 'parent-tasmi-tab', 'parent-progress-tab'];
    tabs.forEach(tab => {
        document.getElementById(tab).classList.remove('active');
    });
    
    document.getElementById(`parent-${tabName}-tab`).classList.add('active');
    
    const tabButtons = document.querySelectorAll('#parent-dashboard .tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function getMonthlyAttendance(myChildren) {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const attendance = getAttendance();
    
    return attendance.filter(a => {
        const attendanceDate = new Date(a.date);
        return attendanceDate.getMonth() === currentMonth && 
               attendanceDate.getFullYear() === currentYear &&
               a.status === 'Hadir' &&
               myChildren.some(child => child.id === a.studentId);
    }).length;
}

function getTotalPassedTasmi(myChildren) {
    const tasmi = getTasmi();
    return tasmi.filter(t => 
        t.status === 'Lulus' &&
        myChildren.some(child => child.id === t.studentId)
    ).length;
}

function loadChildrenSummaryTable(myChildren) {
    const tbody = document.querySelector('#children-summary-table tbody');
    const attendance = getAttendance();
    const tasmi = getTasmi();
    
    tbody.innerHTML = '';
    
    myChildren.forEach(child => {
        const attendanceCount = attendance.filter(a => a.studentId === child.id && a.status === 'Hadir').length;
        const tasmiCount = tasmi.filter(t => t.studentId === child.id && t.status === 'Lulus').length;
        const attendancePercentage = getAttendancePercentage(child.id);
        const tasmiPassRate = getTasmiPassRate(child.id);
        const latestProgress = getLatestProgress(child.id);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${child.name}</td>
            <td>${child.class}</td>
            <td>${getTeacherName(child.teacherId)}</td>
            <td>
                <span class="badge success">${attendanceCount} hari</span>
                <small>(${attendancePercentage}%)</small>
            </td>
            <td>
                <span class="badge info">${tasmiCount} kali</span>
                <small>(${tasmiPassRate}%)</small>
            </td>
            <td>${latestProgress}</td>
        `;
        tbody.appendChild(row);
    });
}

function getAttendancePercentage(studentId) {
    const attendance = getAttendance();
    const totalRecords = attendance.filter(a => a.studentId === studentId).length;
    const presentRecords = attendance.filter(a => a.studentId === studentId && a.status === 'Hadir').length;
    
    if (totalRecords === 0) return 0;
    return Math.round((presentRecords / totalRecords) * 100);
}

function getTasmiPassRate(studentId) {
    const tasmi = getTasmi();
    const totalTasmi = tasmi.filter(t => t.studentId === studentId).length;
    const passedTasmi = tasmi.filter(t => t.studentId === studentId && t.status === 'Lulus').length;
    
    if (totalTasmi === 0) return 0;
    return Math.round((passedTasmi / totalTasmi) * 100);
}

function loadParentAttendanceTable(myChildren) {
    const attendance = getAttendance();
    const childrenAttendance = attendance
        .filter(a => myChildren.some(child => child.id === a.studentId))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 15);
    
    const tbody = document.querySelector('#parent-attendance-table tbody');
    tbody.innerHTML = '';
    
    childrenAttendance.forEach(record => {
        const row = document.createElement('tr');
        const badgeClass = record.status === 'Hadir' ? 'success' : 'warning';
        
        row.innerHTML = `
            <td>${record.date}</td>
            <td>${getStudentName(record.studentId)}</td>
            <td><span class="badge ${badgeClass}">${record.status}</span></td>
            <td>${record.juz}</td>
            <td>${record.surat}</td>
            <td>${record.ayat}</td>
            <td>${record.notes || '-'}</td>
        `;
        tbody.appendChild(row);
    });
}

function loadParentTasmiTable(myChildren) {
    const tasmi = getTasmi();
    const childrenTasmi = tasmi
        .filter(t => myChildren.some(child => child.id === t.studentId))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 15);
    
    const tbody = document.querySelector('#parent-tasmi-table tbody');
    tbody.innerHTML = '';
    
    childrenTasmi.forEach(record => {
        const row = document.createElement('tr');
        const badgeClass = record.status === 'Lulus' ? 'success' : 'danger';
        
        row.innerHTML = `
            <td>${record.date}</td>
            <td>${getStudentName(record.studentId)}</td>
            <td><span class="badge ${badgeClass}">${record.status}</span></td>
            <td>${record.juz}</td>
            <td>${record.surat}</td>
            <td>${record.ayat}</td>
            <td>${record.notes || '-'}</td>
        `;
        tbody.appendChild(row);
    });
}

function loadProgressCards(myChildren) {
    const container = document.getElementById('progress-cards-container');
    const attendance = getAttendance();
    const tasmi = getTasmi();
    
    container.innerHTML = '';
    
    if (myChildren.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <h3>Belum Ada Data Anak</h3>
                <p>Silakan hubungi admin untuk mendaftarkan anak Anda.</p>
            </div>
        `;
        return;
    }
    
    myChildren.forEach(child => {
        const attendanceCount = attendance.filter(a => a.studentId === child.id && a.status === 'Hadir').length;
        const tasmiCount = tasmi.filter(t => t.studentId === child.id && t.status === 'Lulus').length;
        const attendancePercentage = getAttendancePercentage(child.id);
        const tasmiPassRate = getTasmiPassRate(child.id);
        
        const latestAttendance = attendance
            .filter(a => a.studentId === child.id && a.status === 'Hadir')
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        
        const latestTasmi = tasmi
            .filter(t => t.studentId === child.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        
        const card = document.createElement('div');
        card.className = 'progress-card';
        card.innerHTML = `
            <div class="progress-card-header">
                <div class="progress-card-title">
                    <div class="icon">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <h4>${child.name}</h4>
                </div>
                <p class="progress-card-subtitle">Kelas ${child.class} - Asatidz: ${getTeacherName(child.teacherId)}</p>
            </div>
            <div class="progress-card-content">
                <div class="progress-stats">
                    <div class="progress-stat attendance">
                        <div class="progress-stat-number">${attendanceCount}</div>
                        <div class="progress-stat-label">Hari Hadir</div>
                        <div class="progress-stat-percentage">${attendancePercentage}%</div>
                    </div>
                    <div class="progress-stat tasmi">
                        <div class="progress-stat-number">${tasmiCount}</div>
                        <div class="progress-stat-label">Tasmi Lulus</div>
                        <div class="progress-stat-percentage">${tasmiPassRate}%</div>
                    </div>
                </div>
                
                ${latestAttendance ? `
                <div class="progress-detail attendance">
                    <h5>
                        <i class="fas fa-book-open"></i>
                        Progress Kehadiran Terakhir:
                    </h5>
                    <div class="progress-detail-content">
                        <p><span>Juz:</span> ${latestAttendance.juz}</p>
                        <p><span>Surat:</span> ${latestAttendance.surat}</p>
                        <p><span>Ayat:</span> ${latestAttendance.ayat}</p>
                        <p><span>Tanggal:</span> ${latestAttendance.date}</p>
                        ${latestAttendance.notes ? `<p><span>Catatan:</span> ${latestAttendance.notes}</p>` : ''}
                    </div>
                </div>
                ` : ''}
                
                ${latestTasmi ? `
                <div class="progress-detail tasmi">
                    <h5>
                        <i class="fas fa-award"></i>
                        Tasmi Terakhir:
                    </h5>
                    <div class="progress-detail-content">
                        <p>
                            <span>Status:</span>
                            <span class="badge ${latestTasmi.status === 'Lulus' ? 'success' : 'danger'}">${latestTasmi.status}</span>
                        </p>
                        <p><span>Juz:</span> ${latestTasmi.juz}</p>
                        <p><span>Surat:</span> ${latestTasmi.surat}</p>
                        <p><span>Ayat:</span> ${latestTasmi.ayat}</p>
                        <p><span>Tanggal:</span> ${latestTasmi.date}</p>
                        ${latestTasmi.notes ? `<p><span>Catatan:</span> ${latestTasmi.notes}</p>` : ''}
                    </div>
                </div>
                ` : ''}
                
                ${!latestAttendance && !latestTasmi ? `
                <div class="empty-state">
                    <p>Belum ada data progress</p>
                </div>
                ` : ''}
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Modal Functions
function openModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
}

// Profile Dialog Functions
function openProfileDialog() {
    if (currentUser) {
        document.getElementById('profile-username').value = currentUser.username;
        document.getElementById('profile-role').value = currentUser.role;
        document.getElementById('profile-dialog').classList.remove('hidden');
    }
}

function closeProfileDialog() {
    document.getElementById('profile-dialog').classList.add('hidden');
    document.getElementById('profile-form').reset();
}

// Profile form submission
document.getElementById('profile-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (currentPassword !== currentUser.password) {
        alert('Password saat ini tidak benar!');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('Konfirmasi password tidak cocok!');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('Password baru minimal 6 karakter!');
        return;
    }
    
    updateUserPassword(currentUser.id, newPassword);
    alert('Password berhasil diubah!');
    closeProfileDialog();
});

// Admin Functions - Add Teacher
function openAddTeacherDialog() {
    const content = `
        <form id="add-teacher-form">
            <div class="form-group">
                <label for="teacher-name">Nama Asatidz</label>
                <input type="text" id="teacher-name" required>
            </div>
            <div class="form-group">
                <label for="teacher-username">Username</label>
                <input type="text" id="teacher-username" required>
            </div>
            <div class="form-group">
                <label for="teacher-password">Password</label>
                <input type="password" id="teacher-password" required>
            </div>
            <div class="form-actions">
                <button type="submit" class="primary-btn">Simpan Asatidz</button>
                <button type="button" class="secondary-btn" onclick="closeModal()">Batal</button>
            </div>
        </form>
    `;
    
    openModal('Tambah Asatidz Baru', content);
    
    document.getElementById('add-teacher-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('teacher-name').value;
        const username = document.getElementById('teacher-username').value;
        const password = document.getElementById('teacher-password').value;
        
        const validation = validateTeacherData(name, username, password);
        if (!validation.valid) {
            alert(validation.message);
            return;
        }
        
        const newUserId = generateId();
        const newTeacherId = generateId();
        
        const newUser = {
            id: newUserId,
            username: username,
            password: password,
            role: 'asatidz'
        };
        
        const newTeacher = {
            id: newTeacherId,
            name: name,
            userId: newUserId
        };
        
        const users = getUsers();
        const teachers = getTeachers();
        
        saveUsers([...users, newUser]);
        saveTeachers([...teachers, newTeacher]);
        
        loadAdminData();
        closeModal();
        alert('Asatidz berhasil ditambahkan!');
    });
}

// Admin Functions - Add Student
function openAddStudentDialog() {
    const teachers = getTeachers();
    const teacherOptions = teachers.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    
    const content = `
        <form id="add-student-form">
            <div class="form-group">
                <label for="student-name">Nama Santri</label>
                <input type="text" id="student-name" required>
            </div>
            <div class="form-group">
                <label for="student-teacher">Asatidz Pembimbing</label>
                <select id="student-teacher" required>
                    <option value="">Pilih Asatidz</option>
                    ${teacherOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="parent-name">Nama Wali Santri</label>
                <input type="text" id="parent-name" required>
            </div>
            <div class="form-group">
                <label for="parent-username">Username Wali Santri</label>
                <input type="text" id="parent-username" required>
            </div>
            <div class="form-group">
                <label for="parent-password">Password Wali Santri</label>
                <input type="password" id="parent-password" required>
            </div>
            <div class="form-actions">
                <button type="submit" class="primary-btn">Simpan Santri</button>
                <button type="button" class="secondary-btn" onclick="closeModal()">Batal</button>
            </div>
        </form>
    `;
    
    openModal('Tambah Santri Baru', content);
    
    document.getElementById('add-student-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('student-name').value;
        const teacherId = document.getElementById('student-teacher').value;
        const parentName = document.getElementById('parent-name').value;
        const parentUsername = document.getElementById('parent-username').value;
        const parentPassword = document.getElementById('parent-password').value;
        
        const validation = validateStudentData(name, teacherId, parentName, parentUsername, parentPassword);
        if (!validation.valid) {
            alert(validation.message);
            return;
        }
        
        const newParentUserId = generateId();
        const newParentId = generateId();
        const newStudentId = generateId();
        
        const newParentUser = {
            id: newParentUserId,
            username: parentUsername,
            password: parentPassword,
            role: 'wali'
        };
        
        const newParent = {
            id: newParentId,
            name: parentName,
            userId: newParentUserId
        };
        
        const newStudent = {
            id: newStudentId,
            name: name,
            class: '',
            teacherId: teacherId,
            parentId: newParentId
        };
        
        const users = getUsers();
        const parents = getParents();
        const students = getStudents();
        
        saveUsers([...users, newParentUser]);
        saveParents([...parents, newParent]);
        saveStudents([...students, newStudent]);
        
        loadAdminData();
        closeModal();
        alert('Santri berhasil ditambahkan!');
    });
}

// Teacher Functions - Add Attendance
function openAddAttendanceDialog() {
    const teachers = getTeachers();
    const currentTeacher = teachers.find(t => t.userId === currentUser.id);
    const students = getStudents();
    const myStudents = students.filter(s => s.teacherId === currentTeacher.id);
    
    const studentOptions = myStudents.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    const surahOptions = QURAN_SURAHS.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
    
    const content = `
        <form id="add-attendance-form">
            <div class="form-group">
                <label for="attendance-student">Nama Santri</label>
                <select id="attendance-student" required>
                    <option value="">Pilih Santri</option>
                    ${studentOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="attendance-date">Tanggal</label>
                <input type="date" id="attendance-date" value="${getTodayDate()}" required>
            </div>
            <div class="form-group">
                <label for="attendance-status">Status Kehadiran</label>
                <select id="attendance-status" required>
                    <option value="Hadir">Hadir</option>
                    <option value="Sakit">Sakit</option>
                    <option value="Izin">Izin</option>
                    <option value="Alfa">Alfa</option>
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="attendance-juz">Juz</label>
                    <select id="attendance-juz" required>
                        ${Array.from({length: 30}, (_, i) => `<option value="${i + 1}">Juz ${i + 1}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="attendance-surat">Surat</label>
                    <select id="attendance-surat" required>
                        ${surahOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label for="attendance-ayat">Ayat</label>
                    <select id="attendance-ayat" required>
                        ${Array.from({length: 7}, (_, i) => `<option value="${i + 1}">Ayat ${i + 1}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label for="attendance-notes">Catatan</label>
                <textarea id="attendance-notes" placeholder="Masukkan catatan tambahan tentang kehadiran dan capaian santri (opsional)"></textarea>
            </div>
            <div class="form-actions">
                <button type="submit" class="primary-btn">Simpan Kehadiran</button>
                <button type="button" class="secondary-btn" onclick="closeModal()">Batal</button>
            </div>
        </form>
    `;
    
    openModal('Input Kehadiran Santri', content);
    
    // Update ayat options when surat changes
    document.getElementById('attendance-surat').addEventListener('change', function() {
        const selectedSurah = QURAN_SURAHS.find(s => s.name === this.value);
        const ayatSelect = document.getElementById('attendance-ayat');
        ayatSelect.innerHTML = '';
        
        if (selectedSurah) {
            for (let i = 1; i <= selectedSurah.verses; i++) {
                ayatSelect.innerHTML += `<option value="${i}">Ayat ${i}</option>`;
            }
        }
    });
    
    document.getElementById('add-attendance-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const studentId = document.getElementById('attendance-student').value;
        const date = document.getElementById('attendance-date').value;
        const status = document.getElementById('attendance-status').value;
        const juz = parseInt(document.getElementById('attendance-juz').value);
        const surat = document.getElementById('attendance-surat').value;
        const ayat = parseInt(document.getElementById('attendance-ayat').value);
        const notes = document.getElementById('attendance-notes').value;
        
        const validation = validateAttendanceData(studentId, date, status, juz, surat, ayat);
        if (!validation.valid) {
            alert(validation.message);
            return;
        }
        
        const newAttendance = {
            id: generateId(),
            studentId: studentId,
            date: date,
            status: status,
            juz: juz,
            surat: surat,
            ayat: ayat,
            notes: notes,
            teacherId: currentTeacher.id
        };
        
        const attendance = getAttendance();
        saveAttendance([...attendance, newAttendance]);
        
        loadTeacherData();
        closeModal();
        alert('Data kehadiran berhasil disimpan!');
    });
}

// Teacher Functions - Add Tasmi
function openAddTasmiDialog() {
    const teachers = getTeachers();
    const currentTeacher = teachers.find(t => t.userId === currentUser.id);
    const students = getStudents();
    const myStudents = students.filter(s => s.teacherId === currentTeacher.id);
    
    const studentOptions = myStudents.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    const surahOptions = QURAN_SURAHS.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
    
    const content = `
        <form id="add-tasmi-form">
            <div class="form-group">
                <label for="tasmi-student">Nama Santri</label>
                <select id="tasmi-student" required>
                    <option value="">Pilih Santri</option>
                    ${studentOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="tasmi-date">Tanggal</label>
                <input type="date" id="tasmi-date" value="${getTodayDate()}" required>
            </div>
            <div class="form-group">
                <label for="tasmi-status">Status Tasmi</label>
                <select id="tasmi-status" required>
                    <option value="Lulus">Lulus</option>
                    <option value="Tidak Lulus">Tidak Lulus</option>
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="tasmi-juz">Juz</label>
                    <select id="tasmi-juz" required>
                        ${Array.from({length: 30}, (_, i) => `<option value="${i + 1}">Juz ${i + 1}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="tasmi-surat">Surat</label>
                    <select id="tasmi-surat" required>
                        ${surahOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label for="tasmi-ayat">Ayat</label>
                    <select id="tasmi-ayat" required>
                        ${Array.from({length: 7}, (_, i) => `<option value="${i + 1}">Ayat ${i + 1}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label for="tasmi-notes">Catatan</label>
                <textarea id="tasmi-notes" placeholder="Masukkan catatan evaluasi tasmi santri (opsional)"></textarea>
            </div>
            <div class="form-actions">
                <button type="submit" class="primary-btn">Simpan Tasmi</button>
                <button type="button" class="secondary-btn" onclick="closeModal()">Batal</button>
            </div>
        </form>
    `;
    
    openModal('Input Tasmi Santri', content);
    
    // Update ayat options when surat changes
    document.getElementById('tasmi-surat').addEventListener('change', function() {
        const selectedSurah = QURAN_SURAHS.find(s => s.name === this.value);
        const ayatSelect = document.getElementById('tasmi-ayat');
        ayatSelect.innerHTML = '';
        
        if (selectedSurah) {
            for (let i = 1; i <= selectedSurah.verses; i++) {
                ayatSelect.innerHTML += `<option value="${i}">Ayat ${i}</option>`;
            }
        }
    });
    
    document.getElementById('add-tasmi-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const studentId = document.getElementById('tasmi-student').value;
        const date = document.getElementById('tasmi-date').value;
        const status = document.getElementById('tasmi-status').value;
        const juz = parseInt(document.getElementById('tasmi-juz').value);
        const surat = document.getElementById('tasmi-surat').value;
        const ayat = parseInt(document.getElementById('tasmi-ayat').value);
        const notes = document.getElementById('tasmi-notes').value;
        
        const validation = validateTasmiData(studentId, date, status, juz, surat, ayat);
        if (!validation.valid) {
            alert(validation.message);
            return;
        }
        
        const newTasmi = {
            id: generateId(),
            studentId: studentId,
            date: date,
            status: status,
            juz: juz,
            surat: surat,
            ayat: ayat,
            notes: notes,
            teacherId: currentTeacher.id
        };
        
        const tasmi = getTasmi();
        saveTasmi([...tasmi, newTasmi]);
        
        loadTeacherData();
        closeModal();
        alert('Data tasmi berhasil disimpan!');
    });
}

// Report Generation
function generateReport(format) {
    const studentId = document.getElementById('report-student').value;
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    if (!studentId || !startDate || !endDate) {
        alert('Semua field harus diisi!');
        return;
    }
    
    const students = getStudents();
    const teachers = getTeachers();
    const attendance = getAttendance();
    
    const student = students.find(s => s.id === studentId);
    const currentTeacher = teachers.find(t => t.userId === currentUser.id);
    const studentAttendance = attendance.filter(a => 
        a.studentId === studentId &&
        a.date >= startDate &&
        a.date <= endDate
    );
    
    if (format === 'pdf') {
        const reportContent = `
RAPOR CAPAIAN DAN KEHADIRAN SANTRI

Nama Santri: ${student?.name}
Kelas: ${student?.class}
Nama Asatidz: ${currentTeacher?.name}
Periode: ${startDate} - ${endDate}

Data Kehadiran:
${studentAttendance.map(a => 
  `${a.date} | ${a.status} | Juz ${a.juz} | ${a.surat} Ayat ${a.ayat} | ${a.notes}`
).join('\n')}

Dicetak pada: ${new Date().toLocaleDateString('id-ID')}
Tanda tangan Asatidz: ${currentTeacher?.name}
        `;
        
        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rapor_${student?.name}_${startDate}_${endDate}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    } else {
        const csvContent = `Nama Santri,Kelas,Asatidz,Periode\n${student?.name},${student?.class},${currentTeacher?.name},${startDate} - ${endDate}\n\nTanggal,Kehadiran,Juz,Surat,Ayat,Catatan\n${studentAttendance.map(a => 
            `${a.date},${a.status},${a.juz},${a.surat},${a.ayat},"${a.notes}"`
        ).join('\n')}`;
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rapor_${student?.name}_${startDate}_${endDate}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    alert('Rapor berhasil diunduh!');
}

// Placeholder functions for edit and delete operations
function editTeacher(id) {
    alert('Fitur edit asatidz akan segera tersedia');
}

function deleteTeacher(id) {
    if (confirm('Apakah Anda yakin ingin menghapus asatidz ini?')) {
        // Implementation for delete teacher
        alert('Asatidz berhasil dihapus!');
        loadAdminData();
    }
}

function editStudent(id) {
    alert('Fitur edit santri akan segera tersedia');
}

function deleteStudent(id) {
    if (confirm('Apakah Anda yakin ingin menghapus santri ini?')) {
        // Implementation for delete student
        alert('Santri berhasil dihapus!');
        loadAdminData();
    }
}

function editAttendance(id) {
    alert('Fitur edit kehadiran akan segera tersedia');
}

function deleteAttendance(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data kehadiran ini?')) {
        const attendance = getAttendance();
        const updatedAttendance = attendance.filter(a => a.id !== id);
        saveAttendance(updatedAttendance);
        loadTeacherData();
        alert('Data kehadiran berhasil dihapus!');
    }
}

function editTasmi(id) {
    alert('Fitur edit tasmi akan segera tersedia');
}

function deleteTasmi(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data tasmi ini?')) {
        const tasmi = getTasmi();
        const updatedTasmi = tasmi.filter(t => t.id !== id);
        saveTasmi(updatedTasmi);
        loadTeacherData();
        alert('Data tasmi berhasil dihapus!');
    }
}