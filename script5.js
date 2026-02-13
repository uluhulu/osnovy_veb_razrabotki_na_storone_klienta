/**
 * Создает и показывает уведомление
 * @param {string} message - Текст сообщения
 * @param {'success' | 'error'} type - Тип уведомления
 */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    
    // 1. Создаем элемент
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.role = 'alert'; // Для доступности (screen readers)

    toast.innerHTML = `
        <span class="toast__text">${message}</span>
        <button type="button" class="toast__close" aria-label="Закрыть">&times;</button>
    `;

    // 2. Добавляем в контейнер
    container.appendChild(toast);

    // 3. Запускаем анимацию появления (через микро-задержку)
    setTimeout(() => toast.classList.add('show'), 10);

    // 4. Обработчик закрытия
    const closeBtn = toast.querySelector('.toast__close');
    closeBtn.onclick = () => {
        toast.classList.remove('show');
        // Удаляем из DOM после завершения анимации
        toast.addEventListener('transitionend', () => toast.remove());
    };

    // 5. Авто-удаление через 5 секунд (опционально)
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove());
        }
    }, 5000);
}

// ПРИМЕР ИСПОЛЬЗОВАНИЯ (для теста):
// showToast('Данные успешно отправлены!', 'success');
// showToast('Ошибка при подключении к серверу', 'error');

const API_URL = 'http://95.163.242.125:80/images';
const MAX_RETRIES = 3;
const RETRY_DELAY = 1500;

/**
 * Главная функция загрузки галереи
 */
async function initGallery() {
    const container = document.querySelector('.gallery-container');
    
    // ЭТАП 1: Показываем лоадер (заменяет стартовый текст)
    container.innerHTML = '<div class="loader" id="main-loader"></div>';

    let success = false;
    let lastError = '';

    // ЭТАП 2: Цикл попыток
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            const response = await fetch(API_URL);

            if (response.status === 500) {
                throw new Error('Внутренняя ошибка сервера (500)');
            }

            if (!response.ok) {
                throw new Error(`Ошибка сети: ${response.status}`);
            }

            const data = await response.json();
            
            // ЭТАП 3: Обработка результата
            renderGallery(data); 
            success = true;
            break; // Выходим из цикла при успехе

        } catch (error) {
            lastError = error.message;
            console.error(`Попытка ${attempt} провалена: ${lastError}`);
            
            if (attempt < MAX_RETRIES) {
                // Ждем перед следующей попыткой
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
            }
        }
    }

    // ЭТАП 4: Если все попытки провалены
    if (!success) {
        container.innerHTML = `<p class="error-text">Не удалось загрузить изображения после ${MAX_RETRIES} попыток.</p>`;
        showToast(`Ошибка загрузки: ${lastError}`, 'error');
    }
}

/**
 * Функция отрисовки контента
 */
function renderGallery(images) {
    const container = document.querySelector('.gallery-container');
    container.innerHTML = ''; 

    if (!images || images.length === 0) {
        container.innerHTML = '<p class="no-data">Изображения не найдены</p>';
        return;
    }

    images.forEach(img => {
        const card = document.createElement('div');
        card.className = 'gallery-item'; // Класс для карточки
        card.innerHTML = `
            <img src="${img.url}" alt="${img.alt || 'Image'}">
            <div class="gallery-info">
                <p><strong>${img.alt || 'Без названия'}</strong></p>
                <p>${img.description || 'Описание отсутствует'}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

// Запуск при загрузке
document.addEventListener('DOMContentLoaded', () => {
    // 1. Инициализация темы (обработчик кнопки)
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // 2. Инициализация галереи (первичная загрузка)
    initGallery();

    // 3. Обработка кнопки "Обновить галерею"
    const refreshBtn = document.getElementById('refresh-gallery');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            refreshBtn.disabled = true; // Блокируем, чтобы не спамили запросами
            const originalText = refreshBtn.textContent;
            refreshBtn.textContent = '🔄 Обновление...';
            
            await initGallery();
            
            refreshBtn.disabled = false;
            refreshBtn.textContent = originalText;
        });
    }

    // 4. Обработка формы температуры
    const tempForm = document.getElementById('tempForm');
    if (tempForm) {
        tempForm.addEventListener('submit', handleTempSubmit);
    }
});
async function handleTempSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const submitBtn = form.querySelector('.btn-submit');
    const classInput = document.getElementById('classInput');
    const tempInput = document.getElementById('tempInput');

    // Блокировка
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';
    classInput.readOnly = true;
    tempInput.readOnly = true;

    const payload = {
        'class': String(classInput.value),
        'temp': Number(tempInput.value)
    };

    try {
        const response = await fetch('http://95.163.242.125:80/temp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok) {
            showToast(result.message, 'success');
            form.reset();
        } else {
            showToast(result.message || 'Ошибка данных', 'error');
        }
    } catch  {
        showToast('Сервер недоступен', 'error');
    } finally {
        // Разблокировка
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить на сервер';
        classInput.readOnly = false;
        tempInput.readOnly = false;
    }
}

const TEMP_API_URL = 'http://95.163.242.125:80/temp';

document.getElementById('tempForm').addEventListener('submit', async function(event) {
    // 1. Предотвращаем стандартное поведение
    event.preventDefault();

    const form = event.target;
    const submitBtn = form.querySelector('.btn-submit');
    const classInput = document.getElementById('classInput');
    const tempInput = document.getElementById('tempInput');

    // Проверка на наличие элементов (защита от ошибок)
    if (!classInput || !tempInput) {return;}

    // 2. БЛОКИРОВКА: выключаем кнопку и поля ввода сразу
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';
    classInput.readOnly = true;
    tempInput.readOnly = true;

    // 3. Формируем данные с правильными типами
    const payload = {
        'class': String(classInput.value),
        'temp': Number(tempInput.value)
    };

    try {
        // 4. Отправляем POST-запрос
        const response = await fetch(TEMP_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok) {
            // УСПЕХ: Выводим текст из ответа сервера и очищаем форму
            showToast(result.message, 'success');
            form.reset(); 
        } else {
            // ОШИБКА СЕРВЕРА (например, 400): Выводим ошибку, форму НЕ чистим
            showToast(result.message || 'Ошибка валидации', 'error');
        }

    } catch (error) {
        // СЕТЕВАЯ ОШИБКА: Сервер недоступен
        showToast('Не удалось связаться с сервером', 'error');
        console.error('Fetch error:', error);
    } finally {
        // 5. РАЗБЛОКИРОВКА: возвращаем доступ к полям в любом случае
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить на сервер';
        classInput.readOnly = false;
        tempInput.readOnly = false;
    }
});