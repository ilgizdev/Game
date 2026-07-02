const display = document.getElementById('display');
const historyDisplay = document.getElementById('history');
const buttons = document.querySelector('.calc-buttons');

let currentInput = '0';
let previousInput = '';
let operation = null;
let resetScreen = false;

buttons.addEventListener('click', (e) => {
    if (!e.target.matches('button')) return;
    
    const button = e.target;
    const value = button.textContent;
    const action = button.dataset.action;

    // Клик по цифре
    if (!action) {
        appendNumber(value);
    } 
    // Клик по операции (+, -, *, /)
    else if (button.classList.contains('op')) {
        handleOperator(value);
    } 
    // Клик по спецфункциям
    else {
        switch (action) {
            case 'clear':
                clearAll();
                break;
            case 'backspace':
                deleteLast();
                break;
            case 'decimal':
                appendDecimal();
                break;
        }
    }
    updateScreen();
});

// Добавление цифры
function appendNumber(number) {
    if (currentInput === '0' || resetScreen) {
        currentInput = number;
        resetScreen = false;
    } else {
        if (currentInput.length < 15) { // Ограничение на ввод
            currentInput += number;
        }
    }
}

// Добавление точки
function appendDecimal() {
    if (resetScreen) {
        currentInput = '0.';
        resetScreen = false;
        return;
    }
    if (!currentInput.includes('.')) {
        currentInput += '.';
    }
}

// Удаление одного символа
function deleteLast() {
    if (resetScreen) return;
    currentInput = currentInput.slice(0, -1);
    if (currentInput === '' || currentInput === '-') {
        currentInput = '0';
    }
}

// Очистка
function clearAll() {
    currentInput = '0';
    previousInput = '';
    operation = null;
    historyDisplay.textContent = '';
}

// Выбор оператора
function handleOperator(operator) {
    if (operation !== null && !resetScreen) {
        calculate();
    }
    previousInput = currentInput;
    operation = operator;
    historyDisplay.textContent = `${previousInput} ${operation}`;
    resetScreen = true;
}

// Логика кнопки "Равно"
document.getElementById('equal').addEventListener('click', () => {
    if (operation === null || resetScreen) return;
    calculate();
    updateScreen();
});

// Просчет результата
function calculate() {
    let result = 0;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);

    if (isNaN(prev) || document.getElementById('display').textContent === 'Ошибка') return;

    switch (operation) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/': 
            if (current === 0) {
                currentInput = 'Ошибка';
                operation = null;
                historyDisplay.textContent = 'На 0 делить нельзя';
                resetScreen = true;
                return;
            }
            result = prev / current; 
            break;
        default: return;
    }

    // Красиво округляем результат от лишних JS-дробей (например 0.1 + 0.2)
    currentInput = parseFloat(result.toFixed(8)).toString();
    historyDisplay.textContent = `${prev} ${operation} ${current} =`;
    operation = null;
    resetScreen = true;
}

// Обновление цифр на экране
function updateScreen() {
    display.textContent = currentInput;
}

// Добавляем поддержку клавиатуры ПК
window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') appendDecimal();
    if (e.key === '=' || e.key === 'Enter') { e.preventDefault(); calculate(); }
    if (e.key === 'Backspace') deleteLast();
    if (e.key === 'Escape') clearAll();
    if (['+', '-', '*', '/'].includes(e.key)) handleOperator(e.key);
    updateScreen();
});