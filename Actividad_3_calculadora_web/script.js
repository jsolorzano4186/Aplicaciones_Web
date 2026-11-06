let expresion = "";
const historialEl = document.getElementById("historial");
const resultadoEl = document.getElementById("resultado");

// Formatea 2800 -> 2.800 | 2800.5 -> 2.800,5 (formato Ecuador)
function formatearNumero(num) {
    if (isNaN(num) || num === "") return "0";
    return new Intl.NumberFormat('es-EC', { 
        maximumFractionDigits: 8 
    }).format(num);
}

// Formatea toda la expresión para el historial
function formatearExpresion(expr) {
    return expr.split(/([+\-*/%])/g).map(parte => {
        if (/^[0-9.]+$/.test(parte) && parte !== "") {
            const n = parseFloat(parte);
            return isNaN(n) ? parte : formatearNumero(n);
        }
        // Cambia * y / por símbolos bonitos
        return parte.replace('*', '×').replace('/', '÷');
    }).join('');
}

function appendChar(char) {
    const operadores = ['+', '-', '*', '/', '%', '.'];
    const ultimo = expresion.slice(-1);
    
    if (operadores.includes(char) && operadores.includes(ultimo)) {
        expresion = expresion.slice(0, -1);
    }

    expresion += char;
    actualizarDisplay();
}

function actualizarDisplay() {
    historialEl.textContent = formatearExpresion(expresion) || "";
    
    let ultimoNum = expresion.split(/[\+\-\*\/\%]/).pop();
    if (!ultimoNum) {
        resultadoEl.textContent = "0";
        return;
    }
    let n = parseFloat(ultimoNum);
    resultadoEl.textContent = isNaN(n) ? ultimoNum : formatearNumero(n);
}

function clearAll() {
    expresion = "";
    historialEl.textContent = "";
    resultadoEl.textContent = "0";
}

function deleteLast() {
    expresion = expresion.slice(0, -1);
    actualizarDisplay();
    if (expresion === "") {
        resultadoEl.textContent = "0";
    }
}

function calcular() {
    try {
        if (expresion === "") return;
        
        let expFinal = expresion.replace(/%/g, '/100');
        
        if (/[^0-9+\-*/.%()]/.test(expFinal)) {
            throw new Error("Caracter no válido");
        }

        let resultado = Function('"use strict"; return (' + expFinal + ')')();

        if (!isFinite(resultado)) {
            throw new Error("División por cero");
        }

        resultado = Number(resultado.toFixed(8));

        historialEl.textContent = formatearExpresion(expresion) + " =";
        resultadoEl.textContent = formatearNumero(resultado);
        expresion = resultado.toString();

    } catch (e) {
        resultadoEl.textContent = "Error";
        historialEl.textContent = e.message;
        expresion = "";
    }
}

// Teclado físico
document.addEventListener("keydown", (e) => {
    if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '%', '.', '(', ')'].includes(e.key)) {
        appendChar(e.key);
    } else if (e.key === "Enter" || e.key === "=") {
        calcular();
    } else if (e.key === "Backspace") {
        deleteLast();
    } else if (e.key.toLowerCase() === "c" || e.key === "Escape") {
        clearAll();
    }
});