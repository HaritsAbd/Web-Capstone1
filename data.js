// Data management and localStorage functions for the attendance system

// Quran data
const QURAN_SURAHS = [
    { name: 'Al-Fatihah', verses: 7 },
    { name: 'Al-Baqarah', verses: 286 },
    { name: 'Ali Imran', verses: 200 },
    { name: 'An-Nisa', verses: 176 },
    { name: 'Al-Maidah', verses: 120 },
    { name: 'Al-Anam', verses: 165 },
    { name: 'Al-Araf', verses: 206 },
    { name: 'Al-Anfal', verses: 75 },
    { name: 'At-Taubah', verses: 129 },
    { name: 'Yunus', verses: 109 },
    { name: 'Hud', verses: 123 },
    { name: 'Yusuf', verses: 111 },
    { name: 'Ar-Rad', verses: 43 },
    { name: 'Ibrahim', verses: 52 },
    { name: 'Al-Hijr', verses: 99 },
    { name: 'An-Nahl', verses: 128 },
    { name: 'Al-Isra', verses: 111 },
    { name: 'Al-Kahf', verses: 110 },
    { name: 'Maryam', verses: 98 },
    { name: 'Taha', verses: 135 },
    { name: 'Al-Anbiya', verses: 112 },
    { name: 'Al-Hajj', verses: 78 },
    { name: 'Al-Muminun', verses: 118 },
    { name: 'An-Nur', verses: 64 },
    { name: 'Al-Furqan', verses: 77 },
    { name: 'Ash-Shuara', verses: 227 },
    { name: 'An-Naml', verses: 93 },
    { name: 'Al-Qasas', verses: 88 },
    { name: 'Al-Ankabut', verses: 69 },
    { name: 'Ar-Rum', verses: 60 }
];

// Initialize default data
function initializeData() {
    if (!localStorage.getItem('users')) {
        const defaultUsers = [
            { id: '1', username: 'admin', password: 'admin123', role: 'admin' },
            { id: '2', username: 'asatidz1', password: 'asatidz123', role: 'asatidz' },
            { id: '3', username: 'wali1', password: 'wali123', role: 'wali' }
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem('teachers')) {
        const defaultTeachers = [
            { id: '1', name: 'Ustadz Ahmad', userId: '2' }
        ];
        localStorage.setItem('teachers', JSON.stringify(defaultTeachers));
    }

    if (!localStorage.getItem('parents')) {
        const defaultParents = [
            { id: '1', name: 'Bapak Ali', userId: '3' }
        ];
        localStorage.setItem('parents', JSON.stringify(defaultParents));
    }

    if (!localStorage.getItem('students')) {
        const defaultStudents = [
            { id: '1', name: 'Muhammad Rizki', class: '7A', teacherId: '1', parentId: '1' },
            { id: '2', name: 'Fatimah Zahra', class: '7A', teacherId: '1', parentId: '1' }
        ];
        localStorage.setItem('students', JSON.stringify(defaultStudents));
    }

    if (!localStorage.getItem('attendance')) {
        const defaultAttendance = [
            {
                id: '1',
                studentId: '1',
                date: new Date().toISOString().split('T')[0],
                status: 'Hadir',
                juz: 1,
                surat: 'Al-Fatihah',
                ayat: 7,
                notes: 'Hafalan lancar',
                teacherId: '1'
            }
        ];
        localStorage.setItem('attendance', JSON.stringify(defaultAttendance));
    }

    if (!localStorage.getItem('tasmi')) {
        const defaultTasmi = [];
        localStorage.setItem('tasmi', JSON.stringify(defaultTasmi));
    }
}

// Data access functions
function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function getTeachers() {
    return JSON.parse(localStorage.getItem('teachers') || '[]');
}

function getParents() {
    return JSON.parse(localStorage.getItem('parents') || '[]');
}

function getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
}

function getAttendance() {
    return JSON.parse(localStorage.getItem('attendance') || '[]');
}

function getTasmi() {
    return JSON.parse(localStorage.getItem('tasmi') || '[]');
}

// Data save functions
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

function saveTeachers(teachers) {
    localStorage.setItem('teachers', JSON.stringify(teachers));
}

function saveParents(parents) {
    localStorage.setItem('parents', JSON.stringify(parents));
}

function saveStudents(students) {
    localStorage.setItem('students', JSON.stringify(students));
}

function saveAttendance(attendance) {
    localStorage.setItem('attendance', JSON.stringify(attendance));
}

function saveTasmi(tasmi) {
    localStorage.setItem('tasmi', JSON.stringify(tasmi));
}

// Authentication functions
function authenticateUser(username, password) {
    const users = getUsers();
    return users.find(user => user.username === username && user.password === password) || null;
}

function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

function setCurrentUser(user) {
    sessionStorage.setItem('currentUser', JSON.stringify(user));
}

function logout() {
    sessionStorage.removeItem('currentUser');
}

function updateUserPassword(userId, newPassword) {
    const users = getUsers();
    const updatedUsers = users.map(u =>
        u.id === userId ? { ...u, password: newPassword } : u
    );
    saveUsers(updatedUsers);

    // Also update session if the updated user is the current one
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
        const updatedCurrentUser = { ...currentUser, password: newPassword };
        setCurrentUser(updatedCurrentUser);
    }
}

// Utility functions
function generateId() {
    return Date.now().toString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID');
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

// Helper functions for data relationships
function getTeacherName(teacherId) {
    const teachers = getTeachers();
    const teacher = teachers.find(t => t.id === teacherId);
    return teacher ? teacher.name : 'Tidak diketahui';
}

function getParentName(parentId) {
    const parents = getParents();
    const parent = parents.find(p => p.id === parentId);
    return parent ? parent.name : 'Tidak diketahui';
}

function getStudentName(studentId) {
    const students = getStudents();
    const student = students.find(s => s.id === studentId);
    return student ? student.name : 'Tidak diketahui';
}

function getUserByTeacherId(teacherId) {
    const teachers = getTeachers();
    const users = getUsers();
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
        return users.find(u => u.id === teacher.userId);
    }
    return null;
}

function getUserByParentId(parentId) {
    const parents = getParents();
    const users = getUsers();
    const parent = parents.find(p => p.id === parentId);
    if (parent) {
        return users.find(u => u.id === parent.userId);
    }
    return null;
}

// Data validation functions
function validateTeacherData(name, username, password) {
    if (!name || !username || !password) {
        return { valid: false, message: 'Semua field harus diisi!' };
    }
    
    const users = getUsers();
    const existingUser = users.find(u => u.username === username);
    if (existingUser) {
        return { valid: false, message: 'Username sudah digunakan!' };
    }
    
    return { valid: true };
}

function validateStudentData(name, teacherId, parentName, parentUsername, parentPassword) {
    if (!name || !teacherId || !parentName || !parentUsername || !parentPassword) {
        return { valid: false, message: 'Semua field harus diisi!' };
    }
    
    const users = getUsers();
    const existingUser = users.find(u => u.username === parentUsername);
    if (existingUser) {
        return { valid: false, message: 'Username wali santri sudah digunakan!' };
    }
    
    return { valid: true };
}

function validateAttendanceData(studentId, date, status, juz, surat, ayat) {
    if (!studentId || !date || !status || !juz || !surat || !ayat) {
        return { valid: false, message: 'Semua field wajib harus diisi!' };
    }
    
    return { valid: true };
}

function validateTasmiData(studentId, date, status, juz, surat, ayat) {
    if (!studentId || !date || !status || !juz || !surat || !ayat) {
        return { valid: false, message: 'Semua field wajib harus diisi!' };
    }
    
    return { valid: true };
}