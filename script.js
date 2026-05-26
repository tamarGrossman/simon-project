document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM טעון בהצלחה");

    // שליפת אלמנטים מה-HTML
    const buttons = document.querySelectorAll('.button');
    const startButton = document.getElementById('start-button');
    const levelSelect = document.getElementById('level-select');
    const colorSelection = document.getElementById('color-selection');
    const confirmColors = document.getElementById('confirm-colors');
    const gameBoard = document.getElementById('game-board');
    const levelDisplay = document.getElementById('level');
    const scoreDisplay = document.getElementById('score');
    const levelSelectionTitle = document.querySelector('#level-selection h2'); // שליפת כותרת הבחירה

    // יצירת משתנים לניהול המשחק
    let gameSequence = [];//
    let userSequence = [];//הרצף שמשתמש לחץ
    let currentLevel = 0;
    let choosenLevel = 0;
    let score = 0;
    let roundCount = 0;
    const roundsPerLevel = [4, 6, 8, 10]; // מספר הסיבובים בכל רמה
    let availableColors = ['green', 'red', 'yellow', 'blue'];//לפה נכנסים הצבעים שהמשתמש בחר 
    const pointsPerLevel = [0, 5, 10, 15, 20];

    let flashSpeed = 400; // זמן ההבהוב של כל צבע (מתחיל מ-400ms)
    let flashInterval = 800; // זמן המעבר בין צבעים (מתחיל מ-800ms)

    // כאשר לוחצים על כפתור "התחל משחק"
    startButton.addEventListener('click', () => {
        if (colorSelection.style.display === 'none' && gameBoard.style.display === 'none') {
            choosenLevel = parseInt(levelSelect.value);
            colorSelection.style.display = 'block';
            levelSelect.style.display = 'none';
            startButton.style.display = 'none'; 
            levelSelectionTitle.style.display = 'none'; // מסתירים את כותרת הבחירת רמה
            levelDisplay.textContent = `level: ${choosenLevel}`; 
        } else if (gameBoard.style.display === 'grid' && colorSelection.style.display === 'none') {
            startGame();
        }
    });

    // כאשר לוחצים על כפתור "אישור צבעים"
    confirmColors.addEventListener('click', () => {
        availableColors = [];
        const checkboxes = document.querySelectorAll('input[name="colors"]:checked');
        if (checkboxes.length !=4) {
            alert("בחר 4 צבעים !");
            return;
        }
        startButton.style.display = 'block';
        startButton.style.margin = '20px auto';

        checkboxes.forEach(checkbox => availableColors.push(checkbox.value));

        colorSelection.style.display = 'none';
        gameBoard.style.display = 'grid';
       
        buttons.forEach(button => {
            button.style.display = availableColors.includes(button.dataset.color) ? 'block' : 'none';//@
        });
    });

    // פונקציה שמתחילה את המשחק
    function startGame() {
        currentLevel = choosenLevel;
        score = 0;
        roundCount = 0;
        gameSequence = [];
        userSequence = [];
        flashSpeed = 400; // איפוס מהירות ההבהוב
        flashInterval = 800; // איפוס זמן ההמתנה בין הצבעים
        updateDisplay();
        nextRound();
        startButton.style.display = 'none';
    }

    // פונקציה שמתחילה סיבוב חדש
    function nextRound() {
        userSequence = [];
        roundCount++;
        const randomColor = availableColors[Math.floor(Math.random() * availableColors.length)];
        gameSequence.push(randomColor);
        playSequence();
    }

    // פונקציה שמציגה את רצף הצבעים
    function playSequence() {
        let i = 0;
        const interval = setInterval(() => {
            if (i < gameSequence.length) {
                const button = document.querySelector(`.button[data-color='${gameSequence[i]}']`);
                if (button) flashButton(button);
                i++;
            } else {
                clearInterval(interval);
                enableUserInput();
            }
        }, flashInterval); // קביעת מהירות המעבר בין צבעים
    }
    function flashButton(button) {
        // מגדיר אנימציה חלקה לשינויים בשקיפות ובהצללה
        button.style.transition = "opacity 0.2s ease-in-out, box-shadow 0.2s ease-in-out"; 
    
        // שלב ראשון: הכפתור "נדלק" - הופך כמעט שקוף ומקבל הילה זוהרת
        button.style.opacity = "0.3"; // הופך להיות שקוף חלקית
        button.style.boxShadow = "0 0 25px rgba(255, 255, 255, 1)"; // מוסיף הילה לבנה חזקה
    
        // לאחר פרק זמן מוגדר (flashSpeed), הכפתור חוזר למצבו הרגיל
        setTimeout(() => {
            button.style.opacity = "1"; // מחזיר את השקיפות המלאה (הכפתור "נכבה")
            button.style.boxShadow = "none"; // מסיר את ההילה
        }, flashSpeed); // משך זמן ההבהוב לפני החזרה למצב רגיל
    }
    
    // פונקציה שמאפשרת קלט מהשחקן
    function enableUserInput() {
        buttons.forEach(button => {
            button.addEventListener('click', handleUserInput);
        });
    }

    // פונקציה שמטפלת בקלט של השחקן
    function handleUserInput(event) {
        const clickedColor = event.target.dataset.color;
        userSequence.push(clickedColor);

        if (userSequence[userSequence.length - 1] !== gameSequence[userSequence.length - 1]) {
            alert(`טעית! נגמר המשחק. הניקוד שלך: ${score}`);
            resetGame();
            return;
        }

        if (userSequence.length === gameSequence.length) {
            score += pointsPerLevel[currentLevel];
            updateDisplay();
            if (roundCount === roundsPerLevel[currentLevel - 1]) { 
                handleLevelCompletion();
            } else {
                setTimeout(nextRound, 700);
            }
        }
    }

    // פונקציה שמבצע את פעולתה כאשר סיימת את הרמה
function handleLevelCompletion() {
    const userWantsToProceed = confirm(`סיימת את הרמה! ניקודך: ${score}. רוצה לעבור לרמה הבאה?`);

    if (userWantsToProceed) {
        currentLevel++;

        if (currentLevel <= roundsPerLevel.length) { 
       
            levelDisplay.textContent = `level: ${currentLevel}`;
            gameSequence = []; // **איפוס רצף הצבעים**
            roundCount = 0; // **איפוס מספר הסיבובים**

            // **הגברת הקושי**
            flashSpeed = Math.max(100, flashSpeed - 70); // קיצור זמן ההבהוב 
            flashInterval = Math.max(150, flashInterval - 80); // קיצור זמן ההמתנה בין צבעים 

            nextRound();
        } else {
            alert(`גמרת את המשחק! ניקודך הסופי: ${score}`);
            resetGame();
        }
    } else {
        resetGame();
    }
}

    // פונקציה שמאפס את המשחק
    function resetGame() {
        score = 0;
        roundCount = 0;
        gameSequence = [];
        userSequence = [];
        flashSpeed = 400; // איפוס מהירות ההבהוב
        flashInterval = 800; // איפוס זמן ההמתנה בין הצבעים
        updateDisplay();
        
        // מחזירים את כותרת "בחר רמה להתחיל" ואת שאר האלמנטים
        const levelSelectionHeader = document.querySelector('#level-selection h2');
        levelSelectionHeader.style.display = 'block'; // מציגים את הכותרת שוב
        
        levelSelect.style.display = 'block'; // מציגים את תפריט הרמה
        colorSelection.style.display = 'none'; // מסתירים את בחירת הצבעים
        gameBoard.style.display = 'none'; // מסתירים את לוח המשחק
        startButton.style.display = 'block'; // מציגים את כפתור "התחל משחק"
        
        // מחזירים את כפתור ההתחל משחק למרכז
        startButton.style.margin = '20px auto';
    }
    

    // פונקציה שמעדכנת את התצוגה של הרמה והניקוד
    function updateDisplay() {
        levelDisplay.textContent = `level: ${currentLevel}`;
        scoreDisplay.textContent = `score: ${score}`;
    }
});

