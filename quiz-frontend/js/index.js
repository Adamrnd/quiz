// index.js - с параллельной загрузкой деталей
document.addEventListener('DOMContentLoaded', async () => {
    const testsContainer = document.getElementById('tests-container');
    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error');

    try {
        // Загружаем все тесты
        const tests = await QuizAPI.getAllTests();
        
        // Скрываем индикатор загрузки
        loading.style.display = 'none';
        
        // Если тестов нет
        if (!tests || tests.length === 0) {
            testsContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #666;">
                    <h3>Тестов пока нет</h3>
                    <p>Будьте первым, кто создаст тест!</p>
                    <a href="create.html" class="btn btn-success" style="margin-top: 20px;">Создать тест</a>
                </div>
            `;
            return;
        }
        
        // Создаем промисы для загрузки количества вопросов
        const testPromises = tests.map(async (test) => {
            try {
                const testDetails = await QuizAPI.getTest(test.id);
                return {
                    id: test.id,
                    title: test.title,
                    questionCount: testDetails.questions ? testDetails.questions.length : 0
                };
            } catch (error) {
                console.warn(`Не удалось загрузить детали теста ${test.id}:`, error);
                return {
                    id: test.id,
                    title: test.title,
                    questionCount: 0
                };
            }
        });
        
        // Ждем загрузки всех деталей
        const testsWithDetails = await Promise.all(testPromises);
        
        // Отображаем тесты
        testsWithDetails.forEach(test => {
            const testCard = createTestCard(test);
            testsContainer.appendChild(testCard);
        });
        
    } catch (error) {
        loading.style.display = 'none';
        errorDiv.textContent = `Ошибка: ${error.message}`;
        errorDiv.style.display = 'block';
        console.error('Ошибка загрузки тестов:', error);
    }
});

// Создаем карточку теста
function createTestCard(test) {
    const testCard = document.createElement('div');
    testCard.className = 'test-card fade-in';
    testCard.innerHTML = `
        <h3>${test.title || 'Без названия'}</h3>
        <p>Вопросов: ${test.questionCount}</p>
        <p><small>ID: ${test.id}</small></p>
        <button class="take-test" data-test-id="${test.id}">
            Пройти тест
        </button>
        <button class="view-leaderboard" data-test-id="${test.id}" 
                style="margin-top: 10px; width: 100%;">
            Таблица лидеров
        </button>
    `;
    
    // Добавляем стили для кнопок
    const takeTestBtn = testCard.querySelector('.take-test');
    const viewLeaderboardBtn = testCard.querySelector('.view-leaderboard');
    
    takeTestBtn.style.cssText = `
        background: white;
        color: #f5576c;
        border: none;
        padding: 8px 15px;
        border-radius: 20px;
        font-weight: bold;
        margin-top: 10px;
        cursor: pointer;
        width: 100%;
    `;
    
    viewLeaderboardBtn.style.cssText = `
        background: #757575;
        color: white;
        border: none;
        padding: 8px 15px;
        border-radius: 20px;
        font-weight: bold;
        margin-top: 10px;
        cursor: pointer;
        width: 100%;
    `;
    
    // Добавляем обработчики событий
    takeTestBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const testId = takeTestBtn.getAttribute('data-test-id');
        console.log('Нажата кнопка "Пройти тест" для ID:', testId);
        startTest(testId);
    });
    
    viewLeaderboardBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const testId = viewLeaderboardBtn.getAttribute('data-test-id');
        console.log('Нажата кнопка "Таблица лидеров" для ID:', testId);
        viewLeaderboard(testId);
    });
    
    return testCard;
}

// Функция для начала теста
function startTest(testId) {
    console.log('Функция startTest вызвана с ID:', testId);
    
    if (!testId || testId === 'null' || testId === 'undefined') {
        alert('Ошибка: ID теста не найден');
        console.error('Неверный testId:', testId);
        return;
    }
    
    // Проверяем что testId - число
    const idNum = parseInt(testId);
    if (isNaN(idNum)) {
        alert('Ошибка: Неверный формат ID теста');
        console.error('testId не число:', testId);
        return;
    }
    
    // Сохраняем в localStorage
    localStorage.setItem('currentTestId', idNum);
    
    // Перенаправляем на страницу теста
    window.location.href = `test.html?id=${idNum}`;
}

// Функция для просмотра таблицы лидеров
function viewLeaderboard(testId) {
    console.log('Функция viewLeaderboard вызвана с ID:', testId);
    
    if (!testId || testId === 'null' || testId === 'undefined') {
        alert('Ошибка: ID теста не найден');
        return;
    }
    
    const idNum = parseInt(testId);
    if (isNaN(idNum)) {
        alert('Ошибка: Неверный формат ID теста');
        return;
    }
    
    window.location.href = `leaderboard.html?testId=${idNum}`;
}

// Экспортируем функции
window.startTest = startTest;
window.viewLeaderboard = viewLeaderboard;