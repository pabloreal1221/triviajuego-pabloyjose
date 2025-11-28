// 1. CONFIGURACIÓN DEL JUEGO
const TIME_PER_QUESTION = 15; // Segundos por pregunta
const MAX_BONUS = 50;        // Puntos extra máximos por velocidad
const BASE_POINTS = 100;     // Puntos base por respuesta correcta

// 2. BANCO DE PREGUNTAS (13 en total)
const questions = [
    {
        question: "¿Quién es conocido como 'El Matarreyes' (Kingslayer)?",
        options: ["Eddard Stark", "Jaime Lannister", "Tyrion Lannister", "Bronn"],
        answer: "Jaime Lannister",
        points: BASE_POINTS
    },
    {
        question: "¿Cuál es el lema de la Casa Stark?",
        options: ["Fuego y Sangre", "Escuchad mi rugido", "Ours is the Fury", "Se acerca el invierno"],
        answer: "Se acerca el invierno",
        points: BASE_POINTS
    },
    {
        question: "¿Cómo se llama el dragón de Daenerys Targaryen que queda al final?",
        options: ["Viserion", "Rhaegal", "Drogon", "Balerion"],
        answer: "Drogon",
        points: BASE_POINTS
    },
    {
        question: "¿Qué veneno usa Oberyn Martell en su batalla contra La Montaña?",
        options: ["Sombra de la Noche", "El Estrangulador", "Belladonna", "Mantis Roja"],
        answer: "Mantis Roja",
        points: BASE_POINTS
    },
    {
        question: "¿Cuál es el nombre del lobo huargo de Jon Snow?",
        options: ["Verano", "Fantasma", "Lady", "Peludo"],
        answer: "Fantasma",
        points: BASE_POINTS
    },
    {
        question: "¿Quién es el maestre que sirve a la Casa Stark en Invernalia?",
        options: ["Maestre Aemon", "Maestre Luwin", "Gran Maestre Pycelle", "Maestre Cressen"],
        answer: "Maestre Luwin",
        points: BASE_POINTS
    },
    {
        question: "¿En qué ciudad nació Daenerys Targaryen?",
        options: ["Desembarco del Rey", "Pentos", "Meereen", "Rocadragón"],
        answer: "Rocadragón",
        points: BASE_POINTS
    },
    {
        question: "¿Cómo se llama el grupo de soldados eunucos que sigue a Daenerys?",
        options: ["Los Inmaculados", "Los Segundos Hijos", "Los Cuervos de Tormenta", "La Guardia de la Noche"],
        answer: "Los Inmaculados",
        points: BASE_POINTS
    },
    {
        question: "¿Qué personaje es arrojado por una ventana por Jaime Lannister en el primer episodio?",
        options: ["Bran Stark", "Rickon Stark", "Robb Stark", "Theon Greyjoy"],
        answer: "Bran Stark",
        points: BASE_POINTS
    },
    {
        question: "¿Quién era la Reina de las Espinas?",
        options: ["Cersei Lannister", "Margaery Tyrell", "Olenna Tyrell", "Lysa Arryn"],
        answer: "Olenna Tyrell",
        points: BASE_POINTS
    },
    {
        question: "¿Cuál es el título que ostenta Petyr Baelish, alias Meñique?",
        options: ["Señor de Altojardín", "Señor de Nido de Águilas", "Señor de Aguasdulces", "Señor de Harrenhal"],
        answer: "Señor de Harrenhal",
        points: BASE_POINTS
    },
    {
        question: "¿Qué metal puede matar a un Caminante Blanco (White Walker)?",
        options: ["Acero Valyrio", "Oro", "Acero Común", "Bronce"],
        answer: "Acero Valyrio",
        points: BASE_POINTS
    },
    {
        question: "¿Quién, sin saberlo, envenena al Rey Joffrey Baratheon?",
        options: ["Tyrion Lannister", "Sansa Stark", "Olenna Tyrell", "Lord Baelish"],
        answer: "Olenna Tyrell",
        points: BASE_POINTS
    }
];

// 3. VARIABLES DE ESTADO Y TEMPORIZADOR
let currentQuestionIndex = 0;
let score = 0;
let gameIsOver = false;
let timerInterval;
let timeElapsed = 0; // Segundos transcurridos desde que se mostró la pregunta

// 4. REFERENCIAS DEL DOM
const scoreEl = document.getElementById('score');
const questionTextEl = document.getElementById('question-text');
const optionsAreaEl = document.getElementById('options-area');
const resultMessageEl = document.getElementById('result-message');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const timerBarEl = document.getElementById('timer-bar');

// 5. FUNCIONES DE TEMPORIZADOR

// Inicia la cuenta regresiva para la pregunta actual
function startTimer() {
    timeElapsed = 0;
    timerBarEl.style.backgroundColor = '#28a745'; // Verde para tiempo lleno
    
    // Configurar la transición CSS para reflejar el tiempo total
    timerBarEl.style.transition = `width ${TIME_PER_QUESTION}s linear`;
    timerBarEl.style.width = '0%'; // Iniciar la animación
    
    timerInterval = setInterval(() => {
        timeElapsed++;
        let percentageLeft = 100 - (timeElapsed / TIME_PER_QUESTION) * 100;
        
        // El CSS maneja la animación, pero actualizamos el color si queda poco tiempo
        if (percentageLeft <= 33) {
            timerBarEl.style.backgroundColor = '#dc3545'; // Rojo
        }

        if (timeElapsed >= TIME_PER_QUESTION) {
            clearInterval(timerInterval);
            checkAnswer(null, questions[currentQuestionIndex]); // Null para indicar tiempo agotado
        }
    }, 1000); // 1000ms = 1 segundo
}

// Detiene el temporizador
function stopTimer() {
    clearInterval(timerInterval);
    // Reiniciar la transición para que no afecte la barra estática
    timerBarEl.style.transition = 'none'; 
}


// 6. FUNCIONES PRINCIPALES

function displayQuestion() {
    if (currentQuestionIndex >= questions.length) {
        endGame();
        return;
    }

    const currentQ = questions[currentQuestionIndex];
    questionTextEl.textContent = currentQ.question;
    optionsAreaEl.innerHTML = ''; // Limpiar opciones anteriores
    resultMessageEl.textContent = '';
    nextBtn.style.display = 'none';
    
    // Resetear y empezar el temporizador
    timerBarEl.style.width = '100%';
    startTimer();

    // Crear y mostrar botones de opción
    currentQ.options.forEach(option => {
        const button = document.createElement('button');
        button.classList.add('option-btn');
        button.textContent = option;
        
        // Asignar el manejador de clic
        button.addEventListener('click', () => checkAnswer(option, currentQ, button));
        optionsAreaEl.appendChild(button);
    });
}

function checkAnswer(selectedOption, currentQ, selectedButton = null) {
    if (gameIsOver) return;

    stopTimer(); // Detener el reloj inmediatamente

    // Deshabilitar todos los botones después de la selección
    Array.from(optionsAreaEl.children).forEach(btn => btn.disabled = true);
    
    let totalPoints = 0;
    
    if (selectedOption === null) {
        // Tiempo agotado
        resultMessageEl.textContent = `¡Tiempo agotado! La respuesta era: ${currentQ.answer}`;
    } else if (selectedOption === currentQ.answer) {
        // Respuesta Correcta
        
        // 1. Calcular el Bono por Velocidad
        let timeLeft = TIME_PER_QUESTION - timeElapsed;
        // La puntuación extra se basa en el tiempo restante (linealmente)
        let speedBonus = Math.round((timeLeft / TIME_PER_QUESTION) * MAX_BONUS); 
        
        totalPoints = currentQ.points + speedBonus;
        score += totalPoints;
        scoreEl.textContent = score;
        
        resultMessageEl.textContent = `¡Correcto! Base: ${currentQ.points} + Bono (${speedBonus} puntos) = ${totalPoints} puntos.`;
        
        // Marcar el botón seleccionado
        if (selectedButton) selectedButton.classList.add('correct');
        
    } else {
        // Respuesta Incorrecta
        resultMessageEl.textContent = `¡Incorrecto! La respuesta era: ${currentQ.answer}`;
        
        // Marcar el botón seleccionado como incorrecto
        if (selectedButton) selectedButton.classList.add('incorrect');
        
        // Marcar la respuesta correcta en verde
        Array.from(optionsAreaEl.children).find(btn => btn.textContent === currentQ.answer).classList.add('correct');
    }

    // Mostrar el botón "Siguiente Pregunta"
    nextBtn.style.display = 'block';
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        displayQuestion();
    } else {
        endGame();
    }
}

function endGame() {
    gameIsOver = true;
    questionTextEl.textContent = `¡Juego Terminado! Contestaste ${questions.length} preguntas.`;
    optionsAreaEl.innerHTML = ''; // Quitar botones
    nextBtn.style.display = 'none';
    
    // Mensaje final
    resultMessageEl.textContent = `Tu puntuación final es: ${score} puntos. ¡Felicidades!`;
    
    // Mostrar botón de reinicio
    restartBtn.style.display = 'block';
}

function restartGame() {
    currentQuestionIndex = 0;
    score = 0;
    gameIsOver = false;
    scoreEl.textContent = score;
    restartBtn.style.display = 'none';
    displayQuestion();
}

// 7. INICIALIZACIÓN y EVENTOS
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', restartGame);

// Iniciar el juego al cargar la página
displayQuestion();