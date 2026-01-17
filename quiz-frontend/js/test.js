// test.js
let testData = null;
let userAnswers = {};
let timeLeft = 300; // 5 минут по умолчанию
let timerInterval = null;
let testId = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Получаем ID теста из URL
    const urlParams = new URLSearchParams(window.location.search);
    testId = urlParams.get('id') || localStorage.getItem('currentTestId');
    
    if (!testId) {
        alert('Тест не выбран!');
        window.location.href = 'index.html';
        return;
    }

    try {
        // Загружаем тест
        testData = await QuizAPI.getTest(testId);
        document.getElementById('test-title').textContent = testData.title;
        
        // Отображаем вопросы
        displayQuestions(testData.questions);
        
        // Запускаем таймер (если есть ограничение по времени)
        if (testData.timeLimit) {
            timeLeft = testData.timeLimit;
        }
        startTimer();
        
        // Восстанавливаем сохраненные ответы (если есть)
        loadSavedAnswers();
        
    } catch (error) {
        document.getElementById('loading').textContent = `Ошибка: ${error.message}`;
    }
});

function displayQuestions(questions) {
    const questionsList = document.getElementById('questions-list');
    const loading = document.getElementById('loading');
    
    loading.style.display = 'none';
    
    questions.forEach((question, qIndex) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question';
        questionDiv.innerHTML = `
            <h3>Вопрос ${qIndex + 1}: ${question.text}</h3>
            <div id="answers-${question.id}">
                <!-- Варианты ответов -->
            </div>
        `;
        
        questionsList.appendChild(questionDiv);
        
        // Добавляем варианты ответов
        const answersContainer = document.getElementById(`answers-${question.id}`);
        question.answers.forEach((answer, aIndex) => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-option';
            answerDiv.textContent = answer.text;
            answerDiv.onclick = () => selectAnswer(question.id, answer.id);
            answersContainer.appendChild(answerDiv);
        });
    });
}

function selectAnswer(questionId, answerId) {
    // Удаляем выделение со всех ответов этого вопроса
    const answers = document.querySelectorAll(`#answers-${questionId} .answer-option`);
    answers.forEach(answer => answer.classList.remove('selected'));
    
    // Выделяем выбранный ответ
    event.target.classList.add('selected');
    
    // Сохраняем ответ
    userAnswers[questionId] = answerId;
    
    // Сохраняем в localStorage (на случай обновления страницы)
    saveAnswers();
}

function startTimer() {
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            autoSubmit();
        }
        
        // Изменяем цвет при малом остатке времени
        const timer = document.getElementById('timer');
        if (timeLeft <= 60) {
            timer.classList.add('warning');
        }
        if (timeLeft <= 30) {
            timer.classList.remove('warning');
            timer.classList.add('danger');
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timer').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

async function submitTest() {
    const username = document.getElementById('username').value.trim();
    
    if (!username) {
        alert('Пожалуйста, введите ваше имя');
        document.getElementById('username').focus();
        return;
    }
    
    if (Object.keys(userAnswers).length === 0) {
        alert('Пожалуйста, ответьте хотя бы на один вопрос');
        return;
    }
    
    try {
        // Останавливаем таймер
        clearInterval(timerInterval);
        
        // Отправляем ответы
        const submitData = {
            testId: parseInt(testId),
            username: username,
            answers: userAnswers,
            timeSeconds: 300 - timeLeft // Потраченное время
        };
        
        const result = await QuizAPI.submitTest(submitData);
        
        // Показываем результат
        showResult(result.score, result.total);
        
    } catch (error) {
        alert(`Ошибка отправки: ${error.message}`);
    }
}

function autoSubmit() {
    alert('Время вышло! Тест будет отправлен автоматически.');
    submitTest();
}

function showResult(score, total) {
    const percentage = (score / total * 100).toFixed(1);
    let message = '';
    
    if (percentage >= 80) {
        message = 'Отличный результат! Вы настоящий эксперт! 🎓';
    } else if (percentage >= 60) {
        message = 'Хороший результат! Есть куда стремиться! 👍';
    } else if (percentage >= 40) {
        message = 'Неплохо, но можно лучше! 📚';
    } else {
        message = 'Попробуйте еще раз! Удачи в следующий раз! 💪';
    }
    
    document.getElementById('result-score').textContent = `${score}/${total}`;
    document.getElementById('result-message').textContent = 
        `Вы ответили правильно на ${score} из ${total} вопросов (${percentage}%). ${message}`;
    
    document.getElementById('result-modal').style.display = 'flex';
}

function closeResult() {
    document.getElementById('result-modal').style.display = 'none';
    window.location.href = 'index.html';
}

function goToLeaderboard() {
    window.location.href = `leaderboard.html?testId=${testId}`;
}

// Функции для сохранения ответов в localStorage
function saveAnswers() {
    localStorage.setItem(`test_${testId}_answers`, JSON.stringify(userAnswers));
    localStorage.setItem(`test_${testId}_time`, timeLeft);
}

function loadSavedAnswers() {
    const savedAnswers = localStorage.getItem(`test_${testId}_answers`);
    const savedTime = localStorage.getItem(`test_${testId}_time`);
    
    if (savedAnswers) {
        userAnswers = JSON.parse(savedAnswers);
        
        // Восстанавливаем выделение ответов
        Object.keys(userAnswers).forEach(questionId => {
            const answerId = userAnswers[questionId];
            const answerElement = document.querySelector(
                `#answers-${questionId} .answer-option:nth-child(${answerId + 1})`
            );
            if (answerElement) {
                answerElement.classList.add('selected');
            }
        });
    }
    
    if (savedTime) {
        timeLeft = parseInt(savedTime);
    }
}

// Очищаем сохраненные ответы при закрытии страницы
window.addEventListener('beforeunload', () => {
    localStorage.removeItem(`test_${testId}_answers`);
    localStorage.removeItem(`test_${testId}_time`);
});