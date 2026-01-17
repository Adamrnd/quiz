// create.js
let questionCounter = 0;
let savedTestId = null;

document.addEventListener('DOMContentLoaded', () => {
    // Добавляем первый вопрос при загрузке
    addQuestion();
});

function addQuestion() {
    questionCounter++;
    const questionsContainer = document.getElementById('questions-container');
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-card card';
    questionDiv.id = `question-${questionCounter}`;
    questionDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <h3 style="margin: 0;">Вопрос #${questionCounter}</h3>
            <button onclick="removeQuestion(${questionCounter})" class="btn btn-danger" style="padding: 5px 10px;">
                ✕ Удалить
            </button>
        </div>
        
        <div class="form-group">
            <label>Текст вопроса:</label>
            <textarea id="question-text-${questionCounter}" 
                      placeholder="Введите текст вопроса" 
                      rows="3" required></textarea>
        </div>
        
        <div id="answers-container-${questionCounter}">
            <!-- Ответы будут добавляться здесь -->
        </div>
        
        <div style="margin-top: 15px;">
            <button onclick="addAnswer(${questionCounter})" class="btn" style="padding: 8px 15px;">
                ➕ Добавить вариант ответа
            </button>
        </div>
        
        <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
            <small style="color: #666;">
                💡 Не забудьте отметить правильный ответ, нажав на звездочку рядом с вариантом
            </small>
        </div>
    `;
    
    questionsContainer.appendChild(questionDiv);
    
    // Добавляем 2 ответа по умолчанию
    addAnswer(questionCounter);
    addAnswer(questionCounter);
}

function addAnswer(questionNumber) {
    const answersContainer = document.getElementById(`answers-container-${questionNumber}`);
    const answerCount = answersContainer.children.length + 1;
    
    const answerDiv = document.createElement('div');
    answerDiv.className = 'answer-item';
    answerDiv.style.cssText = `
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        padding: 10px;
        background: white;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
    `;
    
    answerDiv.innerHTML = `
        <button onclick="markCorrect(this, ${questionNumber})" 
                class="correct-btn" 
                style="background: none; border: none; font-size: 20px; 
                       cursor: pointer; margin-right: 10px; color: #ccc;">
            ★
        </button>
        
        <input type="text" 
               class="answer-input" 
               placeholder="Вариант ответа ${answerCount}"
               style="flex: 1; padding: 8px; border: none; outline: none;"
               required>
        
        <button onclick="removeAnswer(this)" 
                class="btn btn-danger" 
                style="padding: 5px 10px; margin-left: 10px;">
            ✕
        </button>
    `;
    
    answersContainer.appendChild(answerDiv);
}

function markCorrect(button, questionNumber) {
    // Сбрасываем все звездочки в этом вопросе
    const questionDiv = document.getElementById(`question-${questionNumber}`);
    const allStars = questionDiv.querySelectorAll('.correct-btn');
    allStars.forEach(star => {
        star.style.color = '#ccc';
        star.textContent = '☆';
    });
    
    // Устанавливаем выбранную
    button.style.color = '#ffd700';
    button.textContent = '★';
}

function removeAnswer(button) {
    const answerItem = button.parentElement;
    if (answerItem.parentElement.children.length > 1) {
        answerItem.remove();
    } else {
        alert('В вопросе должен быть хотя бы один вариант ответа');
    }
}

function removeQuestion(questionNumber) {
    const questionDiv = document.getElementById(`question-${questionNumber}`);
    if (document.querySelectorAll('.question-card').length > 1) {
        questionDiv.remove();
        // Перенумеровываем оставшиеся вопросы
        renumberQuestions();
    } else {
        alert('В тесте должен быть хотя бы один вопрос');
    }
}

function renumberQuestions() {
    const questions = document.querySelectorAll('.question-card');
    questionCounter = 0;
    
    questions.forEach((questionDiv, index) => {
        questionCounter++;
        const questionNumber = questionCounter;
        questionDiv.id = `question-${questionNumber}`;
        
        // Обновляем заголовок
        const title = questionDiv.querySelector('h3');
        title.textContent = `Вопрос #${questionNumber}`;
        
        // Обновляем ID контейнера ответов
        const answersContainer = questionDiv.querySelector('[id^="answers-container-"]');
        answersContainer.id = `answers-container-${questionNumber}`;
        
        // Обновляем обработчики кнопок
        const correctBtn = questionDiv.querySelector('.correct-btn');
        const removeBtn = questionDiv.querySelector('button.btn-danger');
        
        if (correctBtn && correctBtn.onclick) {
            correctBtn.onclick = () => markCorrect(correctBtn, questionNumber);
        }
        
        if (removeBtn && removeBtn.onclick) {
            removeBtn.onclick = () => removeQuestion(questionNumber);
        }
        
        // Обновляем обработчики для всех кнопок ответов
        const answerBtns = questionDiv.querySelectorAll('.correct-btn');
        answerBtns.forEach(btn => {
            btn.onclick = () => markCorrect(btn, questionNumber);
        });
    });
}

async function saveTest() {
    const testTitle = document.getElementById('test-title').value.trim();
    const timeLimit = parseInt(document.getElementById('time-limit').value) * 60; // в секунды
    
    if (!testTitle) {
        alert('Пожалуйста, введите название теста');
        document.getElementById('test-title').focus();
        return;
    }
    
    // Собираем вопросы
    const questions = [];
    const questionCards = document.querySelectorAll('.question-card');
    
    if (questionCards.length === 0) {
        alert('Добавьте хотя бы один вопрос');
        return;
    }
    
    for (const card of questionCards) {
        const questionNumber = card.id.split('-')[1];
        const questionText = document.getElementById(`question-text-${questionNumber}`).value.trim();
        
        if (!questionText) {
            alert(`Вопрос #${questionNumber}: пожалуйста, введите текст вопроса`);
            document.getElementById(`question-text-${questionNumber}`).focus();
            return;
        }
        
        // Собираем ответы
        const answers = [];
        const answerInputs = card.querySelectorAll('.answer-input');
        let hasCorrectAnswer = false;
        
        if (answerInputs.length < 2) {
            alert(`Вопрос #${questionNumber}: добавьте хотя бы 2 варианта ответа`);
            return;
        }
        
        answerInputs.forEach((input, index) => {
            const answerText = input.value.trim();
            if (!answerText) {
                alert(`Вопрос #${questionNumber}, ответ ${index + 1}: пожалуйста, введите текст ответа`);
                input.focus();
                return;
            }
            
            // Проверяем, правильный ли этот ответ
            const answerItem = input.parentElement;
            const starBtn = answerItem.querySelector('.correct-btn');
            const isCorrect = starBtn.style.color === 'rgb(255, 215, 0)';
            
            if (isCorrect) hasCorrectAnswer = true;
            
            answers.push({
                text: answerText,
                isCorrect: isCorrect
            });
        });
        
        if (!hasCorrectAnswer) {
            alert(`Вопрос #${questionNumber}: отметьте правильный ответ`);
            return;
        }
        
        questions.push({
            text: questionText,
            answers: answers
        });
    }
    
    try {
        // Создаем объект для отправки
        const testData = {
            title: testTitle,
            questions: questions
        };
        
        // Добавляем timeLimit, если указано
        if (timeLimit > 0) {
            testData.timeLimit = timeLimit;
        }
        
        // Отправляем на сервер
        const result = await QuizAPI.createTest(testData);
        
        // Извлекаем ID созданного теста из ответа
        const match = result.match(/id = (\d+)/);
        if (match) {
            savedTestId = match[1];
            showSuccess(savedTestId);
        } else {
            savedTestId = null;
            showSuccess();
        }
        
    } catch (error) {
        alert(`Ошибка сохранения: ${error.message}`);
    }
}

function showSuccess(testId) {
    const message = testId 
        ? `Ваш тест успешно создан! ID теста: ${testId}`
        : 'Ваш тест успешно создан!';
    
    document.getElementById('success-message').textContent = message;
    document.getElementById('success-modal').style.display = 'flex';
}

function goToTest() {
    if (savedTestId) {
        window.location.href = `test.html?id=${savedTestId}`;
    } else {
        window.location.href = 'index.html';
    }
}

function goToHome() {
    window.location.href = 'index.html';
}