// Login credentials (untuk demo, dalam production gunakan backend yang aman)
const USERS = {
    petugas: {
        password: 'siapa123',
        role: 'petugas',
        name: 'Petugas RS'
    },
    it: {
        password: 'saya123',
        role: 'it',
        name: 'Staf IT'
    }
};

// CAPTCHA Variables
let captchaAnswer = 0;

// Generate CAPTCHA sederhana (operasi matematika)
function generateCaptcha() {
    const num1 = Math.floor(Math.random() * 10) + 1; // 1-10
    const num2 = Math.floor(Math.random() * 10) + 1; // 1-10
    const operators = ['+', '-', 'x'];
    const operator = operators[Math.floor(Math.random() * operators.length)];

    let question = '';

    switch (operator) {
        case '+':
            captchaAnswer = num1 + num2;
            question = `${num1} + ${num2} = ?`;
            break;
        case '-':
            // Pastikan hasilnya positif
            if (num1 >= num2) {
                captchaAnswer = num1 - num2;
                question = `${num1} - ${num2} = ?`;
            } else {
                captchaAnswer = num2 - num1;
                question = `${num2} - ${num1} = ?`;
            }
            break;
        case 'x':
            captchaAnswer = num1 * num2;
            question = `${num1} × ${num2} = ?`;
            break;
    }

    document.getElementById('captchaText').textContent = question;
    document.getElementById('captchaInput').value = '';
}

// Initialize CAPTCHA when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    console.log('Login script initializing...');

    // Elements
    const captchaText = document.getElementById('captchaText');
    const captchaInput = document.getElementById('captchaInput');
    const refreshBtn = document.getElementById('refreshCaptcha');
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');

    if (captchaText && captchaInput) {
        generateCaptcha();
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', function () {
            generateCaptcha();
            if (errorMsg) errorMsg.textContent = '';
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

// Separate handler for login
function handleLogin(e) {
    e.preventDefault();

    const roleEl = document.getElementById('role');
    const passEl = document.getElementById('password');
    const captchaInputEl = document.getElementById('captchaInput');
    const errorMsg = document.getElementById('errorMsg');
    const successMsg = document.getElementById('successMsg');

    if (!roleEl || !passEl || !captchaInputEl || !errorMsg || !successMsg) {
        console.error('Critical elements missing from login form');
        return;
    }

    const role = roleEl.value;
    const password = passEl.value;
    const captchaInputValue = captchaInputEl.value;
    const captchaInput = parseInt(captchaInputValue);

    // Clear messages
    errorMsg.textContent = '';
    successMsg.textContent = '';
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';

    // Validasi role
    if (!role) {
        showError(errorMsg, 'Silakan pilih role terlebih dahulu!');
        return;
    }

    // Validasi password kosong
    if (!password) {
        showError(errorMsg, 'Password harus diisi!');
        return;
    }

    // Validasi CAPTCHA
    if (!captchaInputValue) {
        showError(errorMsg, 'Silakan isi jawaban CAPTCHA!');
        return;
    }

    if (captchaInput !== captchaAnswer) {
        showError(errorMsg, 'Jawaban CAPTCHA salah! Silakan coba lagi.');
        generateCaptcha();
        return;
    }

    // Cek kredensial berdasarkan role
    const user = USERS[role];
    if (user && user.password === password) {
        successMsg.textContent = 'Login berhasil! Mengalihkan...';
        successMsg.style.display = 'block';

        sessionStorage.setItem('userRole', user.role);
        sessionStorage.setItem('userName', user.name);
        sessionStorage.setItem('isLoggedIn', 'true');

        document.getElementById('loginForm').reset();
        generateCaptcha();

        setTimeout(() => {
            if (role === 'petugas') {
                window.location.href = 'input.html';
            } else if (role === 'it') {
                window.location.href = 'dashboard.html';
            }
        }, 1000);
    } else {
        showError(errorMsg, 'Password salah!');
        passEl.value = '';
        generateCaptcha();
    }
}

function showError(el, msg) {
    el.textContent = msg;
    el.style.display = 'block';
}

// Clear password saat role berubah
document.getElementById('role').addEventListener('change', function () {
    document.getElementById('password').value = '';
    document.getElementById('captchaInput').value = '';
    document.getElementById('errorMsg').textContent = '';
    document.getElementById('successMsg').textContent = '';
    generateCaptcha(); // Generate CAPTCHA baru
});