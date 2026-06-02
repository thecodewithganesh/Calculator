let expression = '';
let justCalculated = false;

const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');

function updateDisplay() {
  expressionEl.textContent = expression;

  // Shrink font if result is long
  const len = resultEl.textContent.length;
  resultEl.classList.toggle('small', len > 10);
}

function appendChar(char) {
  const operators = ['+', '-', '*', '/'];

  // After pressing =, start fresh if a number is pressed
  if (justCalculated) {
    if (!operators.includes(char)) {
      expression = '';
    }
    justCalculated = false;
  }

  // Prevent double operators
  const lastChar = expression.slice(-1);
  if (operators.includes(char) && operators.includes(lastChar)) {
    expression = expression.slice(0, -1);
  }

  // Prevent double decimal in the same number segment
  if (char === '.') {
    const parts = expression.split(/[\+\-\*\/]/);
    const lastPart = parts[parts.length - 1];
    if (lastPart.includes('.')) return;
  }

  expression += char;
  updateDisplay();
  liveEvaluate();
}

function liveEvaluate() {
  try {
    const cleaned = expression.replace(/÷/g, '/').replace(/×/g, '*');
    const value = Function('"use strict"; return (' + cleaned + ')')();
    if (isFinite(value)) {
      resultEl.textContent = parseFloat(value.toFixed(10)).toString();
    }
  } catch (e) {
    // Keep showing last valid result
  }
  resultEl.classList.toggle('small', resultEl.textContent.length > 10);
}

function calculate() {
  if (!expression) return;
  try {
    const cleaned = expression.replace(/÷/g, '/').replace(/×/g, '*');
    const value = Function('"use strict"; return (' + cleaned + ')')();
    if (!isFinite(value)) {
      expressionEl.textContent = expression + ' =';
      resultEl.textContent = 'Error';
      expression = '';
      return;
    }
    const result = parseFloat(value.toFixed(10)).toString();
    expressionEl.textContent = expression + ' =';
    expression = result;
    resultEl.textContent = result;
    justCalculated = true;
  } catch (e) {
    resultEl.textContent = 'Error';
    expression = '';
  }
  resultEl.classList.toggle('small', resultEl.textContent.length > 10);
}

function clearAll() {
  expression = '';
  justCalculated = false;
  resultEl.textContent = '0';
  expressionEl.textContent = '';
  resultEl.classList.remove('small');
}

function deleteLast() {
  if (justCalculated) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay();
  if (expression) {
    liveEvaluate();
  } else {
    resultEl.textContent = '0';
  }
}

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') appendChar(e.key);
  else if (e.key === '.') appendChar('.');
  else if (e.key === '+') appendChar('+');
  else if (e.key === '-') appendChar('-');
  else if (e.key === '*') appendChar('*');
  else if (e.key === '/') { e.preventDefault(); appendChar('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace') deleteLast();
  else if (e.key === 'Escape') clearAll();
});
