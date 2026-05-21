const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

let questionsDb = [];

// Load questions database
function loadQuestionsDb() {
    try {
        const dbPath = path.join(__dirname, 'questions-db.json');
        const data = fs.readFileSync(dbPath, 'utf8');
        questionsDb = JSON.parse(data);
        // Add index as id if not present
        questionsDb.forEach((q, index) => {
            q.id = index;
        });
    } catch (error) {
        console.error('Error loading questions database:', error);
    }
}

// Get 3 random unique questions
function getRandomQuestions() {
    const shuffled = [...questionsDb].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
}

// Compute score based on user answers
function computeScore(questionIds, userAnswers) {
    let score = 0;
    questionIds.forEach(id => {
        const question = questionsDb[id];
        if (question && userAnswers[id] === question.answer) {
            score++;
        }
    });
    return score;
}

// IPC Handlers
ipcMain.handle('get-random-questions', () => {
    return getRandomQuestions();
});

ipcMain.handle('compute-score', (event, { questionIds, userAnswers }) => {
    return computeScore(questionIds, userAnswers);
});

function createWindow() {
    const win = new BrowserWindow({
        width: 500,
        height: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    win.setMenu(null);
    win.loadFile('app.html');
}

app.whenReady().then(() => {
    loadQuestionsDb();
    createWindow();
});