// leaderboard.js
let allTests = [];
let currentTestId = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Получаем ID теста из URL
    const urlParams = new URLSearchParams(window.location.search);
    const testId = urlParams.get('testId');
    
    try {
        // Загружаем все тесты для выпадающего списка
        allTests = await QuizAPI.getAllTests();
        populateTestSelect(allTests, testId);
        
        // Если есть ID в URL, загружаем таблицу лидеров
        if (testId) {
            currentTestId = testId;
            loadLeaderboard(testId);
        }
        
    } catch (error) {
        document.getElementById('leaderboard-error').textContent = `Ошибка: ${error.message}`;
        document.getElementById('leaderboard-error').style.display = 'block';
    }
});

function populateTestSelect(tests, selectedId) {
    const select = document.getElementById('test-select');
    select.innerHTML = '<option value="">Выберите тест...</option>';
    
    tests.forEach(test => {
        const option = document.createElement('option');
        option.value = test.id;
        option.textContent = test.title;
        option.selected = test.id == selectedId;
        select.appendChild(option);
    });
}

async function loadLeaderboard(testId) {
    const container = document.getElementById('leaderboard-container');
    const loading = document.getElementById('leaderboard-loading');
    const empty = document.getElementById('empty-leaderboard');
    
    // Сбрасываем контейнер
    container.innerHTML = '';
    loading.style.display = 'block';
    empty.style.display = 'none';
    
    try {
        const leaderboard = await QuizAPI.getLeaderboard(testId);
        loading.style.display = 'none';
        
        // Обновляем заголовок
        const test = allTests.find(t => t.id == testId);
        document.getElementById('leaderboard-title').textContent = 
            test ? `Рейтинг: ${test.title}` : 'Таблица лидеров';
        
        if (!leaderboard || leaderboard.length === 0) {
            empty.style.display = 'block';
            return;
        }
        
        // Сортируем: сначала по очкам (убывание), потом по времени (возрастание)
        leaderboard.sort((a, b) => {
            if (b.score !== a.score) {
                return b.score - a.score;
            }
            return a.timeSeconds - b.timeSeconds;
        });
        
        // Отображаем таблицу
        displayLeaderboardTable(leaderboard);
        
    } catch (error) {
        loading.style.display = 'none';
        document.getElementById('leaderboard-error').textContent = `Ошибка: ${error.message}`;
        document.getElementById('leaderboard-error').style.display = 'block';
    }
}

function displayLeaderboardTable(entries) {
    const container = document.getElementById('leaderboard-container');
    
    // Создаем медальки для первых трех мест
    const medals = ['🥇', '🥈', '🥉'];
    
    const table = document.createElement('table');
    table.innerHTML = `
        <thead>
            <tr>
                <th style="width: 60px;">Место</th>
                <th>Игрок</th>
                <th>Результат</th>
                <th>Время</th>
                <th>Процент</th>
            </tr>
        </thead>
        <tbody>
            ${entries.map((entry, index) => {
                const medal = index < 3 ? medals[index] + ' ' : '';
                const position = index + 1;
                const percentage = ((entry.score / entry.total) * 100).toFixed(1);
                const timeFormatted = formatTime(entry.timeSeconds);
                
                return `
                    <tr ${index < 3 ? 'style="background: linear-gradient(135deg, #fff9c4 0%, #ffecb3 100%);"' : ''}>
                        <td style="text-align: center; font-weight: bold;">
                            ${medal}${position}
                        </td>
                        <td>
                            <strong>${entry.username}</strong>
                            ${index < 3 ? '<span style="font-size: 20px; margin-left: 5px;">' + medals[index] + '</span>' : ''}
                        </td>
                        <td>${entry.score}/${entry.total}</td>
                        <td>${timeFormatted}</td>
                        <td><strong>${percentage}%</strong></td>
                    </tr>
                `;
            }).join('')}
        </tbody>
    `;
    
    container.appendChild(table);
}

function formatTime(seconds) {
    if (!seconds) return '—';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function changeTest() {
    const select = document.getElementById('test-select');
    const testId = select.value;
    
    if (testId) {
        currentTestId = testId;
        
        // Обновляем URL без перезагрузки страницы
        const url = new URL(window.location);
        url.searchParams.set('testId', testId);
        window.history.pushState({}, '', url);
        
        loadLeaderboard(testId);
    }
}

function refreshLeaderboard() {
    if (currentTestId) {
        loadLeaderboard(currentTestId);
    } else {
        alert('Сначала выберите тест');
    }
}

// Поддержка кнопки "Назад" в браузере
window.addEventListener('popstate', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const testId = urlParams.get('testId');
    if (testId) {
        currentTestId = testId;
        document.getElementById('test-select').value = testId;
        loadLeaderboard(testId);
    }
});