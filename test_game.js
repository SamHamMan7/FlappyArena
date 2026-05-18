const fs = require('fs');
const html = fs.readFileSync('FlappyArena.html', 'utf8');
const scriptContent = html.match(/<script>([\s\S]*?)<\/script>/)[1];

// Mock DOM
global.document = {
    getElementById: () => ({
        getContext: () => ({
            fillRect: () => {},
            strokeRect: () => {},
            beginPath: () => {},
            arc: () => {},
            fill: () => {},
            stroke: () => {},
            fillText: () => {},
            save: () => {},
            translate: () => {},
            rotate: () => {},
            drawImage: () => {},
            restore: () => {},
            scale: () => {},
            moveTo: () => {},
            lineTo: () => {}
        }),
        addEventListener: () => {},
        style: {}
    }),
    querySelectorAll: () => [],
    addEventListener: () => {},
};
global.window = {
    innerWidth: 800,
    innerHeight: 600,
    addEventListener: () => {},
    requestAnimationFrame: () => {}
};
global.Math = Math;
global.Image = class {};
global.Audio = class {
    constructor() {
        this.play = () => {};
        this.volume = 1;
    }
};

try {
    eval(scriptContent);
    console.log("Script evaluated successfully.");
} catch (e) {
    console.error("Script evaluation failed:", e);
}
