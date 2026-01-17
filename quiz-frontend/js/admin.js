// admin.js
const ADMIN_PASSWORD = "admin123"; // Простой пароль для демо
let isAuthenticated = false;

document.addEventListener('DOMContentLoaded', () => {
    // Проверяем, авторизован ли пользователь
    checkAuth();
});

function checkAuth() {
    const auth = localStorage.getItem('admin_auth');
    if (auth === 'true') {
        isAuthenticated = true;
        showAdminContent();
    } else {
        showLoginForm();
    }
}

function login() {
    const password = document.getElementById('admin-password').value;
    
    if (password === ADMIN_PASSWORD) {
        isAuthenticated = true;
        localStorage.setItem('admin_auth', 'true');
        showAdminContent();
    } else {
        alert('Неверный пароль');
    }
}

function logout() {
    isAuthenticated = false;
    localStorage.removeItem('admin_auth');
    showLoginForm();
}

function showLoginForm() {
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('admin-content').style.display = 'none';
    document.getElementById('logout-btn').style.display = 'none';
}

function showAdminContent() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('admin-content').style.display = 'block';
    document.getElementById('logout-btn').style.display = 'inline-block';
    
    // Загружаем данные
    loadAdminData();
}

async function loadAdminData() {
    try {
        // Загружаем тесты
        const tests = await QuizAPI.getAllTests();
        displayAdminTests(tests);
        
        // Загружаем результаты
        const results = await QuizAPI.getAllResults();
        displayAdminResults(results);
        
    } catch (error) {
        document.getElementById('admin-error').textContent = `Ошибка: ${error.message}`;
        document.getElementById('admin-error').style.display = 'block';
    }
}

function displayAdminTests(tests) {
    const container = document.getElementById('admin-tests-list');
    const loading = document.getElementById('admin-loading');
    
    loading.style.display = 'none';
    
    if (!tests || tests.length === 0) {
        container.innerHTML = '<p style="color: #666;">Тестов пока нет</p>';
        return;
    }
    
    const table = document.createElement('table');
    table.innerHTML = `
        <thead>
            <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Вопросов</th>
                <th>Действия</th>
            </tr>
        </thead>
        <tbody id="admin-tests-table-body">
        </tbody>
    `;
    
    container.appendChild(table);
    const tbody = document.getElementById('admin-tests-table-body');
    
    tests.forEach(test => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${test.id}</td>
            <td><strong>${test.title}</strong></td>
            <td>${test.questions ? test.questions.length : '?'}</td>
            <td>
                <button onclick="deleteTest(${test.id})" class="btn btn-danger" style="padding: 5px 10px;">
                    Удалить
                </button>
                <button onclick="viewTest(${test.id})" class="btn" style="padding: 5px 10px; margin-left: 5px;">
                    Просмотр
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function displayAdminResults(results) {
    const container = document.getElementById('results-container');
    const loading = document.getElementById('results-loading');
    
    loading.style.display = 'none';
    
    if (!results || results.length === 0) {
        container.innerHTML = '<p style="color: #666;">Результатов пока нет</p>';
        return;
    }
    
    // Сортируем по дате (последние первые)
    results.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
    
    const table = document.createElement('table');
    table.innerHTML = `
        <thead>
            <tr>
                <th>Пользователь</th>
                <th>Тест ID</th>
                <th>Результат</th>
                <th>Время</th>
                <th>Дата</th>
            </tr>
        </thead>
        <tbody>
            ${results.map(result => `
                <tr>
                    <td>${result.username || 'Аноним'}</td>
                    <td>${result.testId || '?'}</td>
                    <td>${result.score || 0}/${result.total || 0}</td>
                    <td>${result.timeSeconds || 0} сек</td>
                    <td>${formatDate(result.timestamp)}</td>
                </tr>
            `).join('')}
        </tbody>
    `;
    
    container.appendChild(table);
}

function formatDate(timestamp) {
    if (!timestamp) return '—';
    const date = new Date(timestamp);
    return date.toLocaleString('ru-RU');
}

async function deleteTest(testId) {
    if (!confirm(`Вы уверены, что хотите удалить тест #${testId}? Это действие нельзя отменить!`)) {
        return;
    }
    
    try {
        await QuizAPI.deleteTest(testId);
        alert(`Тест #${testId} удален`);
        loadAdminData(); // Обновляем список
    } catch (error) {
        alert(`Ошибка удаления: ${error.message}`);
    }
}

function viewTest(testId) {
    window.open(`test.html?id=${testId}`, '_blank');
}

function refreshData() {
    loadAdminData();
    alert('Данные обновлены');
}

function exportResults() {
    // Простая реализация экспорта в JSON
    QuizAPI.getAllResults().then(results => {
        const dataStr = JSON.stringify(results, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'quiz-results.json';
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }).catch(error => {
        alert(`Ошибка экспорта: ${error.message}`);
    });
}