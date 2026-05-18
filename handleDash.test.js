const test = require('node:test');
const assert = require('node:assert');
const { handleDash, DASH_COOLDOWN_TIME } = require('./gameLogic.js');

// Mock global variables
global.bird = {
    isStunned: false,
    isShotgunning: false,
    direction: 'right',
    isDashing: false,
    vx: 0,
    velocity: 0
};
global.dashCooldown = 0;
global.dashReady = true;
global.keys = { s: false };
global.dashBar = {
    style: {
        width: '100%',
        backgroundColor: 'orange'
    }
};
global.dashText = {
    style: {
        color: 'orange'
    },
    innerText: 'DASH READY'
};
global.setTimeout = (callback, delay) => {
    callback();
};

test('handleDash - when bird is stunned, it should return early', (t) => {
    global.bird.isStunned = true;
    const initialDashCooldown = global.dashCooldown;
    handleDash();
    assert.strictEqual(global.dashCooldown, initialDashCooldown);
    global.bird.isStunned = false; // Reset for next tests
});

test('handleDash - cooldown decrementing', (t) => {
    global.dashCooldown = 1000;
    global.dashReady = false;
    handleDash();
    assert.strictEqual(global.dashCooldown, 1000 - 16);
    assert.strictEqual(global.dashBar.style.width, ((DASH_COOLDOWN_TIME - (1000 - 16)) / DASH_COOLDOWN_TIME * 100) + '%');
});

test('handleDash - cooldown finishing', (t) => {
    global.dashCooldown = 10;
    global.dashReady = false;
    handleDash();
    assert.strictEqual(global.dashCooldown, -6);
    assert.strictEqual(global.dashReady, false); // It will be true in the NEXT call where dashCooldown <= 0

    handleDash();
    assert.strictEqual(global.dashReady, true);
    assert.strictEqual(global.dashBar.style.width, '100%');
    assert.strictEqual(global.dashBar.style.backgroundColor, 'orange');
    assert.strictEqual(global.dashText.innerText, 'DASH READY');
});

test('handleDash - performing a dash', (t) => {
    global.dashCooldown = 0;
    global.dashReady = true;
    global.keys.s = true;
    global.bird.direction = 'right';
    global.bird.isShotgunning = false;

    handleDash();

    assert.strictEqual(global.dashCooldown, DASH_COOLDOWN_TIME);
    assert.strictEqual(global.dashReady, false);
    assert.strictEqual(global.dashBar.style.width, '0%');
    assert.strictEqual(global.bird.isDashing, false); // setTimeout was mocked to run immediately
    assert.strictEqual(global.bird.vx, 50);
    assert.strictEqual(global.bird.velocity, 0);

    global.keys.s = false; // Reset
});

test('handleDash - dash blocked by shotgunning', (t) => {
    global.dashCooldown = 0;
    global.dashReady = true;
    global.keys.s = true;
    global.bird.isShotgunning = true;

    handleDash();

    assert.strictEqual(global.dashCooldown, 0);
    assert.strictEqual(global.dashReady, true);

    global.bird.isShotgunning = false;
    global.keys.s = false;
});
