// api.js
const API_BASE = 'http://localhost:4567';

class QuizAPI {
    // Получить список всех тестов
    static async getAllTests() {
        const response = await fetch(`${API_BASE}/tests`);
        if (!response.ok) throw new Error('Не удалось загрузить тесты');
        return response.json();
    }

    // Получить конкретный тест по ID
    static async getTest(id) {
        const response = await fetch(`${API_BASE}/tests/${id}`);
        if (!response.ok) throw new Error('Тест не найден');
        return response.json();
    }

    // Создать новый тест
    static async createTest(testData) {
        const response = await fetch(`${API_BASE}/tests`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testData)
        });
        
        if (!response.ok) throw new Error('Ошибка создания теста');
        return response.text();
    }

    // Отправить ответы на тест
    static async submitTest(submitData) {
        const response = await fetch(`${API_BASE}/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(submitData)
        });
        
        if (!response.ok) throw new Error('Ошибка отправки ответов');
        return response.json();
    }

    // Получить таблицу лидеров для теста
    static async getLeaderboard(testId) {
        const response = await fetch(`${API_BASE}/leaderboard?testId=${testId}`);
        if (!response.ok) throw new Error('Не удалось загрузить таблицу лидеров');
        return response.json();
    }

    // Удалить тест (админ)
    static async deleteTest(testId) {
        const response = await fetch(`${API_BASE}/admin/tests/${testId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Ошибка удаления теста');
        return response.text();
    }

    // Получить все результаты (админ)
    static async getAllResults() {
        const response = await fetch(`${API_BASE}/admin/results`);
        if (!response.ok) throw new Error('Не удалось загрузить результаты');
        return response.json();
    }

    // Сохранить результат (альтернативный метод)
    static async saveResult(resultData) {
        const response = await fetch(`${API_BASE}/results`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(resultData)
        });
        
        if (!response.ok) throw new Error('Ошибка сохранения результата');
        return response.text();
    }
}