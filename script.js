// State
let current = "0";
let previous = null;
let operator = null;

let resetNext = false;
let justCalculated = false;

// Elements
const resultEl = document.getElementById("result");
const exprEl = document.getElementById("expression");
const acBtn = document.getElementById("btn-ac");

// Operator maps
const opIds = {
  "/": "op-div",
  "*": "op-mul",
  "-": "op-sub",
  "+": "op-add"
};

const opSymbols = {
  "/": "÷",
  "*": "×",
  "-": "−",
  "+": "+"
};

// Update display
function updateDisplay(flash = false) {
  resultEl.textContent = format(current);

  const len = resultEl.textContent.length;

  resultEl.className =
    "result " +
    (len > 12 ? "small" : len > 9 ? "medium" : "large");

  acBtn.textContent = current === "0" && !previous ? "AC" : "C";

  if (flash) {
    resultEl.classList.add("flash");
    setTimeout(() => resultEl.classList.remove("flash"), 150);
  }
}

// Format numbers
function format(value) {
  if (value === "Error") return "Error";

  const num = parseFloat(value);
  if (isNaN(num)) return value;

  if (value.endsWith(".")) return value;

  if (Math.abs(num) >= 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
    return num.toExponential(5);
  }

  return parseFloat(num.toPrecision(12)).toString();
}

// Input numbers
function input(num) {
  if (justCalculated && !operator) {
    current = num;
    justCalculated = false;
    clearHighlight();
  } else if (resetNext) {
    current = num;
    resetNext = false;
  } else {
    if (current === "0") {
      current = num;
    } else if (current.length < 15) {
      current += num;
    }
  }

  updateDisplay();
  updateExpression();
}

// Dot
function inputDot() {
  if (resetNext) {
    current = "0.";
    resetNext = false;
  } else if (!current.includes(".")) {
    current += ".";
  }

  updateDisplay();
}

// Set operator
function setOp(op) {
  if (operator && !resetNext) {
    calculate(true);
  }

  previous = parseFloat(current);
  operator = op;
  resetNext = true;
  justCalculated = false;

  highlight(op);
  updateExpression();
}

// Calculate
function calculate(chain = false) {
  if (!operator || previous === null) return;

  const a = previous;
  const b = parseFloat(current);

  if (operator === "/" && b === 0) {
    current = "Error";
    resetState();
    return;
  }

  let result;

  if (operator === "+") result = a + b;
  if (operator === "-") result = a - b;
  if (operator === "*") result = a * b;
  if (operator === "/") result = a / b;

  if (!chain) {
    exprEl.textContent =
      format(a.toString()) +
      " " +
      opSymbols[operator] +
      " " +
      format(b.toString()) +
      " =";
  }

  current = parseFloat(result.toPrecision(12)).toString();

  resetState(true);
  updateDisplay(true);
}

// Clear
function clearAll() {
  if (acBtn.textContent === "C") {
    current = "0";
  } else {
    current = "0";
    previous = null;
    operator = null;
    resetNext = false;
    justCalculated = false;
    exprEl.textContent = "";
    clearHighlight();
  }

  updateDisplay();
}

// Toggle sign
function toggleSign() {
  if (current === "0" || current === "Error") return;

  current = current.startsWith("-")
    ? current.slice(1)
    : "-" + current;

  updateDisplay();
}

// Percent
function percent() {
  const num = parseFloat(current);
  if (isNaN(num)) return;

  current = previous !== null
    ? (previous * num) / 100
    : num / 100;

  current = current.toString();
  updateDisplay();
}

// Expression line
function updateExpression() {
  if (operator && previous !== null) {
    exprEl.textContent =
      format(previous.toString()) + " " + opSymbols[operator];
  }
}

// Highlight
function highlight(op) {
  clearHighlight();
  const el = document.getElementById(opIds[op]);
  if (el) el.classList.add("active-op");
}

function clearHighlight() {
  Object.values(opIds).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("active-op");
  });
}

// Reset helper
function resetState(done = false) {
  operator = null;
  previous = null;
  resetNext = true;
  justCalculated = done;
  clearHighlight();
}

// Keyboard support
document.addEventListener("keydown", e => {
  if (e.key >= "0" && e.key <= "9") input(e.key);

  else if (e.key === ".") inputDot();

  else if (["+", "-", "*", "/"].includes(e.key)) {
    if (e.key === "/") e.preventDefault();
    setOp(e.key);
  }

  else if (e.key === "Enter" || e.key === "=") {
    calculate();
  }

  else if (e.key === "Backspace") {
    if (current.length > 1 && current !== "Error") {
      current = current.slice(0, -1);
    } else {
      current = "0";
    }
    updateDisplay();
  }

  else if (e.key === "Escape") clearAll();

  else if (e.key === "%") percent();
});

// Start
updateDisplay();