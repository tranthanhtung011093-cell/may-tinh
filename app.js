// Lấy các phần tử giao diện cần thao tác
const exprEl = document.getElementById("expr");
const resultEl = document.getElementById("result");
const historyListEl = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

const STORAGE_KEY = "may_tinh_history_v1";
let expr = "";
let history = loadHistory();

// Tách biểu thức thành danh sách token (số và toán tử) để tính an toàn
function tokenize(input) {
  const tokens = [];
  let num = "";

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const isNumberChar = /[0-9.]/.test(ch);
    const isUnaryMinus =
      ch === "-" && (i === 0 || "+-*/(".includes(input[i - 1]));

    if (isNumberChar || isUnaryMinus) {
      num += ch;
    } else if ("+-*/%".includes(ch)) {
      if (num === "" || num === "-") return null;
      tokens.push(Number(num));
      tokens.push(ch);
      num = "";
    } else {
      return null;
    }
  }

  if (num === "" || num === "-") return null;
  tokens.push(Number(num));
  return tokens;
}

// Tính theo thứ tự ưu tiên: *, /, % trước rồi +, -
function evaluateExpr(input) {
  const normalized = input.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
  if (normalized.includes("(")) {
    // Xử lý đơn giản cho dấu % ở cuối số
    const simple = input.replace(/%/g, "*0.01");
    const tokens = tokenize(simple);
    if (!tokens || tokens.some(Number.isNaN)) return "Lỗi";

    // Bước 1: nhân / chia
    const pass1 = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const t = tokens[i];
      if (t === "*" || t === "/") {
        const prev = pass1.pop();
        const next = tokens[i + 1];
        if (next === undefined) return "Lỗi";
        if (t === "/" && next === 0) return "Chia 0";
        pass1.push(t === "*" ? prev * next : prev / next);
        i += 1;
      } else {
        pass1.push(t);
      }
    }

    // Bước 2: cộng / trừ
    let total = pass1[0];
    for (let i = 1; i < pass1.length; i += 2) {
      const op = pass1[i];
      const next = pass1[i + 1];
      if (next === undefined) return "Lỗi";
      total = op === "+" ? total + next : total - next;
    }

    return Number.isFinite(total) ? String(Number(total.toFixed(8))) : "Lỗi";
  }
  return "Lỗi";
}

function updateDisplay() {
  exprEl.textContent = expr || "0";
  const preview = expr ? evaluateExpr(expr) : "0";
  resultEl.textContent = preview === "Lỗi" || preview === "Chia 0" ? "0" : preview;
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 6)));
}

function renderHistory() {
  historyListEl.innerHTML = "";
  history.slice(0, 6).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    historyListEl.appendChild(li);
  });
}

// Lắng nghe bấm nút bằng event delegation
document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const val = btn.dataset.val;

  if (action === "clear") {
    expr = "";
    resultEl.textContent = "0";
    updateDisplay();
    return;
  }

  if (action === "back") {
    expr = expr.slice(0, -1);
    updateDisplay();
    return;
  }

  if (action === "eq") {
    if (!expr) return;
    const ans = evaluateExpr(expr);
    resultEl.textContent = ans;
    if (ans !== "Lỗi" && ans !== "Chia 0") {
      history.unshift(`${expr} = ${ans}`);
      saveHistory();
      renderHistory();
      expr = ans;
      exprEl.textContent = expr;
    }
    return;
  }

  if (val) {
    // Tránh nhập 2 dấu thập phân trong cùng một số
    const lastPart = expr.split(/[+\-*/%]/).pop();
    if (val === "." && lastPart.includes(".")) return;

    // Tránh 2 toán tử liên tiếp (trừ số âm sau toán tử)
    const lastChar = expr.slice(-1);
    if ("+-*/%".includes(val) && "+-*/%".includes(lastChar)) {
      expr = expr.slice(0, -1) + val;
    } else {
      expr += val;
    }
    updateDisplay();
  }
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
});

renderHistory();
updateDisplay();
