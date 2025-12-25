// auth.js

// --- ВАЖНО: API_BASE_URL удален, так как InfinityFree не поддерживает Node.js ---
const CURRENT_USER_KEY = 'currentUser';
const USERS_STORAGE_KEY = 'mockUsers'; // Для имитации базы данных

// --- Вспомогательные функции (для статической имитации) ---

/**
 * Имитация базы данных пользователей (только localStorage)
 */
function getMockUsers() {
    const users = localStorage.getItem(USERS_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
}

function saveMockUsers(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

/**
 * Возвращает данные текущего авторизованного пользователя из сессии (localStorage).
 */
function getCurrentUser() {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
}

function saveCurrentUser(userData) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData));
}


// --- Логика Регистрации (Mocked) ---
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim().toLowerCase(); // Приводим к нижнему регистру
        const password = document.getElementById('regPassword').value;
        const password2 = document.getElementById('regPassword2').value;
        let role = document.getElementById('regRole').value; // Используем let, так как роль может измениться

        // 1. Проверка совпадения паролей
        if (password !== password2) {
            alert('Пароли не совпадают!');
            return;
        }

        // 2. ЖЕСТКАЯ ПРОВЕРКА РОЛИ УЧИТЕЛЯ
        const ADMIN_EMAIL = 'alexshef2006@mail.ru';

        if (role === 'teacher' && email !== ADMIN_EMAIL) {
            alert('Ошибка: Регистрация в качестве учителя доступна только для администратора системы.');
            return; // Блокируем регистрацию
        }

        // Автоматически делаем учителем, если введена админская почта
        if (email === ADMIN_EMAIL) {
            role = 'teacher';
        }

        const users = getMockUsers();
        
        // 3. Проверка уникальности
        if (users.some(u => u.email === email)) {
            alert('Ошибка регистрации: Пользователь с таким Email уже существует.');
            return;
        }
        if (users.some(u => u.username === username)) {
            alert('Ошибка регистрации: Пользователь с таким именем уже существует.');
            return;
        }

        // 4. Создание пользователя
        const newUser = { 
            id: Date.now(),
            username, 
            email, 
            password, 
            role, 
            registrationDate: new Date().toISOString()
        };

        users.push(newUser);
        saveMockUsers(users); // Сохраняем в "БД"
        saveCurrentUser(newUser); // Авторизуем

        alert(`Регистрация успешна! Ваша роль: ${role === 'teacher' ? 'Учитель' : 'Ученик'}`);
        window.location.href = newUser.role === 'teacher' ? 'admin-panel.html' : 'profile.html';
    });
}

// --- Логика Входа (Mocked) ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const identifier = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        const users = getMockUsers();
        
        // Поиск пользователя и проверка пароля
        const user = users.find(u => 
            (u.username === identifier || u.email === identifier.toLowerCase()) && u.password === password
        );

        if (user) {
            saveCurrentUser(user);
            alert('Вход успешен (имитация)!');
            window.location.href = user.role === 'teacher' ? 'admin-panel.html' : 'profile.html';
        } else {
            alert('Ошибка входа: Неверное имя пользователя/Email или пароль.');
        }
    });
}


// --- Логика Выхода (Logout) ---
document.addEventListener('click', (e) => {
    if (e.target.id === 'logoutBtn' || e.target.id === 'logoutBtnProfile') {
        e.preventDefault();
        localStorage.removeItem(CURRENT_USER_KEY);
        alert('Вы вышли из системы.');
        window.location.href = 'index.html';
    }
});

// --- Динамическое Обновление Навигации и Защита Роутов ---
document.addEventListener('DOMContentLoaded', () => {
    const user = getCurrentUser();
    const authContainer = document.getElementById("authButtonContainer");
    
    // Обновление навигации на главной странице
    if (authContainer) {
        if (!user) {
            authContainer.innerHTML = `<a href="login.html" class="nav-link">Вход</a>`;
            const welcomeText = document.getElementById("welcomeText");
            if(welcomeText) welcomeText.textContent = "Добро пожаловать! Здесь вы найдёте уроки, тесты и материалы.";
        } else {
            const linkText = user.role === 'teacher' ? 'Админ-панель' : 'Кабинет';
            authContainer.innerHTML = `
                <a href="${user.role === 'teacher' ? 'admin-panel.html' : 'profile.html'}" class="nav-link">
                    ${linkText} (${user.username})
                </a>
                <a class="nav-link" href="#" id="logoutBtn">Выйти</a>
            `;
            const welcomeText = document.getElementById("welcomeText");
            if(welcomeText) welcomeText.textContent = "Рады снова видеть вас, " + user.username + "!";
        }
    }

    // Защита страниц (перенаправляет неавторизованных)
    const path = window.location.pathname.split('/').pop();
    if ((path === 'profile.html' || path === 'admin-panel.html') && !user) {
        window.location.href = 'login.html';
    }
    
    // Защита админки (перенаправляет учеников)
    if (path === 'admin-panel.html' && user && user.role !== 'teacher') {
         window.location.href = 'profile.html';
    }
    
    // Вставка данных пользователя на странице profile.html
    if (path === 'profile.html' && user) {
        const profileUsernameEl = document.getElementById('profileUsername');
        const profileRoleEl = document.getElementById('profileRole');
        const profileEmailEl = document.getElementById('profileEmail');
        const profileRegDateEl = document.getElementById('profileRegDate');
        
        if (profileUsernameEl) profileUsernameEl.textContent = user.username || 'Не указано';
        if (profileRoleEl) profileRoleEl.textContent = user.role === 'teacher' ? 'Учитель' : 'Ученик';
        if (profileEmailEl) profileEmailEl.textContent = user.email || 'Не указано';
        if (profileRegDateEl) profileRegDateEl.textContent = new Date(user.registrationDate).toLocaleDateString('ru-RU') || 'Неизвестна';
    }
});