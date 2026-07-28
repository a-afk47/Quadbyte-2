// Matrix digital rain effect - JavaScript (Node.js) version of rain.py
// Run with: node rain.js
// Stop with: Ctrl+C

const MATRIX_CHARS = [
    "- ", "* ", "% ", "& ", "# ", "@ ", "1 ", "2 ", "3 ", "4 ", "5 ", "6 ", "7 ", "8 ", "9 ", "0 ",
    "ア", "ィ", "イ", "ゥ", "ウ", "ェ", "エ", "ォ", "オ", "カ", "ガ", "キ", "ギ", "ク", "グ", "ケ", "ゲ", "コ",
    "ゴ", "サ", "ザ", "シ", "ジ", "ス", "ズ", "セ", "ゼ", "ソ", "ゾ", "タ", "ダ", "チ", "ヂ", "ッ", "ツ", "ヅ", "テ"
];
const TERMINAL_COLOURS = ["22", "28"];

class Matrix {
    constructor(screenWidth = 150, lineCount = 750, lineSpeed = 100) {
        this._screenWidth = screenWidth;
        this._lineCount = lineCount;
        this._lineSpeed = lineSpeed; // milliseconds
        this.lineArray = {};
    }

    _getTextColourLightGreenChar() {
        return "\x1b[38;5;15m";
    }

    _getTextColourRandomChar() {
        const randomIndex = Math.floor(Math.random() * 2); // 0 or 1
        return "\x1b[38;5;" + TERMINAL_COLOURS[randomIndex] + "m";
    }

    _getCharacter() {
        const randomIndex = Math.floor(Math.random() * MATRIX_CHARS.length);
        return MATRIX_CHARS[randomIndex];
    }

    _setScreenLineArray() {
        for (let i = 0; i < this._screenWidth; i++) {
            this.lineArray[i] = 1;
        }
    }

    async startMatrix() {
        this._setScreenLineArray();

        for (let l = 0; l < this._lineCount; l++) {
            let line = "";

            for (const m of Object.keys(this.lineArray)) {
                const n = this.lineArray[m];

                if (n === 1 || n === 2) {
                    if (n === 2) {
                        line += this._getTextColourLightGreenChar() + this._getCharacter();
                        this.lineArray[m] = 1;
                    } else {
                        line += this._getTextColourRandomChar() + this._getCharacter();
                    }

                    if (randomInt(1, 30) === 1) {
                        this.lineArray[m] = 0;
                    }
                } else {
                    line += this._getTextColourRandomChar() + " ";
                    if (randomInt(1, 60) === 1) {
                        this.lineArray[m] = 2;
                    }
                }
            }

            console.log(line);
            await sleep(this._lineSpeed);
        }
    }
}

// Helper: random integer between min and max, inclusive (like Python's randint)
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper: sleep for a given number of milliseconds
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Main
(async () => {
    const matrix = new Matrix();
    await matrix.startMatrix();
})();
