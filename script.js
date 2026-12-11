
// Get calculator elements
const display = document.getElementById("display");
const previous = document.getElementById("previous");

const buttons = document.querySelectorAll(".buttons button");

const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history");


// Store the current expression
let expression = "";
let justCalculated = false;


// Update the calculator display
function updateDisplay() {
    display.value = expression;
}


// Clear the calculator
function clearCalculator() {
    expression = "";
    previous.textContent = "";
    justCalculated = false;

    updateDisplay();
}


// Delete the last character
function deleteLast() {
    expression = expression.slice(0, -1);
    previous.textContent = "";
    justCalculated = false;

    updateDisplay();
}


// Add a value to the expression
function addValue(value) {

    const operators = ["+", "-", "*", "/"];

    // Start a new expression after a result
    if (justCalculated) {

        if (!operators.includes(value) && value !== "%") {
            expression = "";
        }

        justCalculated = false;
        previous.textContent = "";
    }

    // Prevent multiple decimal points in one number
    if (value === ".") {

        const currentNumber = expression.split(/[+\-*/]/).pop();

        if (currentNumber.includes(".")) {
            return;
        }

        if (currentNumber === "") {
            expression += "0";
        }
    }

    // Prevent two operators in a row
    if (operators.includes(value)) {

        if (expression === "") {

            if (value !== "-") {
                return;
            }

        } else {

            const lastCharacter = expression.slice(-1);

            if (operators.includes(lastCharacter)) {

                if (value === "-" && lastCharacter !== "-") {
                    expression += value;
                } else {
                    expression = expression.slice(0, -1) + value;
                }

                updateDisplay();
                return;
            }
        }
    }

    // Prevent percentage without a number
    if (value === "%") {

        if (!/\d$/.test(expression)) {
            return;
        }

        if (expression.endsWith("%")) {
            return;
        }
    }

    expression += value;

    updateDisplay();
}


// Safely calculate a mathematical expression
function evaluateExpression(input) {

    const tokens = input.match(/\d*\.?\d+|[+\-*/%]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseExpression() {

        let result = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {

            const operator = tokens[position];
            position++;

            const nextValue = parseTerm();

            if (operator === "+") {
                result += nextValue;
            } else {
                result -= nextValue;
            }
        }

        return result;
    }


    function parseTerm() {

        let result = parseNumber();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {

            const operator = tokens[position];
            position++;

            const nextValue = parseNumber();

            if (operator === "*") {
                result *= nextValue;
            } else {

                if (nextValue === 0) {
                    throw new Error("Cannot divide by zero");
                }

                result /= nextValue;
            }
        }

        return result;
    }


    function parseNumber() {

        let sign = 1;

        // Handle positive and negative numbers
        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {

            if (tokens[position] === "-") {
                sign *= -1;
            }

            position++;
        }

        const token = tokens[position];

        if (!token || !/^\d*\.?\d+$/.test(token)) {
            throw new Error("Invalid number");
        }

        position++;

        let number = Number(token) * sign;

        // Convert percentage into a decimal
        if (tokens[position] === "%") {
            number = number / 100;
            position++;
        }

        return number;
    }


    const result = parseExpression();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return result;
}


// Add calculation to history
function addToHistory(calculation, result) {

    const emptyMessage = historyList.querySelector(".empty-history");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const historyItem = document.createElement("li");

    historyItem.textContent = `${calculation} = ${result}`;

    historyList.prepend(historyItem);

}


// Calculate the result
function calculateResult() {

    if (expression === "") {
        return;
    }

    const calculation = expression;

    try {

        const result = evaluateExpression(calculation);

        const roundedResult = Number(result.toFixed(10));

        // Show the original calculation above
        previous.textContent = calculation + " =";

        // Show the answer below
        expression = String(roundedResult);

        updateDisplay();

        // Save the calculation in history
        addToHistory(calculation, expression);

        justCalculated = true;

    }

    catch (error) {

        display.value = "Error";
        previous.textContent = error.message;

        expression = "";
        justCalculated = false;

    }

}


// Handle calculator button clicks
buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;

        if (value === "AC") {
            clearCalculator();
        }

        else if (value === "DEL") {
            deleteLast();
        }

        else if (value === "=") {
            calculateResult();
        }

        else {
            addValue(value);
        }

    });

});


// Handle keyboard input
document.addEventListener("keydown", event => {

    const key = event.key;

    // Numbers and operators
    if (/^[0-9+\-*/.%]$/.test(key)) {

        event.preventDefault();
        addValue(key);

    }

    // Enter or equals calculates the result
    else if (key === "Enter" || key === "=") {

        event.preventDefault();
        calculateResult();

    }

    // Backspace deletes the last character
    else if (key === "Backspace") {

        event.preventDefault();
        deleteLast();

    }

    // Escape clears the calculator
    else if (key === "Escape") {

        event.preventDefault();
        clearCalculator();

    }

});


// Clear calculation history
clearHistoryButton.addEventListener("click", () => {

    historyList.innerHTML =
        '<li class="empty-history">No calculations yet</li>';

});
