# quiz

✨ Особенности
🎮 Прохождение тестов с ограничением по времени

📝 Создание своих тестов через удобный конструктор

🏆 Таблица лидеров для каждого теста

⚙️ Админ-панель для управления контентом

📱 Адаптивный дизайн для всех устройств

🚀 Быстрый старт
1. Клонирование
bash
git clone https://github.com/your-username/quiz-platform.git
cd quiz-platform
2. Настройка БД (PostgreSQL)
sql
CREATE DATABASE quizdb;
-- Таблицы создадутся автоматически при первом запуске
3. Запуск бэкенда
bash
cd backend
mvn clean package
java -jar target/quiz-platform.jar
Бэкенд запустится на http://localhost:4567

4. Запуск фронтенда
Просто откройте frontend/index.html в браузере.

📁 Структура проекта
text
backend/     # Java + Spark + PostgreSQL
frontend/    # HTML/CSS/JS
database/    # SQL скрипты
🔧 Технологии
Бэкенд: Java 11, Spark Java, PostgreSQL, Gson

Фронтенд: Vanilla JavaScript, CSS3, HTML5

База данных: PostgreSQL

Сборка: Maven
🛠️ Разработка
Локальная разработка
bash
# 1. Запустить PostgreSQL
docker run -d -p 5432:5432 --name quiz-postgres -e POSTGRES_PASSWORD=secret postgres:13

# 2. Запустить бэкенд
cd backend && mvn exec:java

# 3. Открыть фронтенд
open frontend/index.html
