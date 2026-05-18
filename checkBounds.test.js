const test = require('node:test');
const assert = require('node:assert');
const { checkBounds } = require('./utils.js');

// Mocking canvas for testing
global.canvas = {
    width: 800,
    height: 600
};

test('checkBounds - top boundary', () => {
    const obj = { x: 100, y: -10, width: 30, height: 30, velocity: -5, vx: 0 };
    checkBounds(obj);
    assert.strictEqual(obj.y, 0);
    assert.strictEqual(obj.velocity, 0);
});

test('checkBounds - bottom boundary', () => {
    const obj = { x: 100, y: 580, width: 30, height: 30, velocity: 5, vx: 0 };
    checkBounds(obj);
    assert.strictEqual(obj.y, canvas.height - obj.height);
    assert.strictEqual(obj.velocity, 0);
});

test('checkBounds - bottom boundary (negative velocity should not be reset)', () => {
    const obj = { x: 100, y: 580, width: 30, height: 30, velocity: -5, vx: 0 };
    checkBounds(obj);
    assert.strictEqual(obj.y, canvas.height - obj.height);
    assert.strictEqual(obj.velocity, -5);
});

test('checkBounds - left boundary', () => {
    const obj = { x: -10, y: 100, width: 30, height: 30, velocity: 0, vx: -5 };
    checkBounds(obj);
    assert.strictEqual(obj.x, 0);
    assert.strictEqual(obj.vx, 0);
});

test('checkBounds - right boundary', () => {
    const obj = { x: 780, y: 100, width: 30, height: 30, velocity: 0, vx: 5 };
    checkBounds(obj);
    assert.strictEqual(obj.x, canvas.width - obj.width);
    assert.strictEqual(obj.vx, 0);
});

test('checkBounds - within bounds', () => {
    const obj = { x: 100, y: 100, width: 30, height: 30, velocity: 5, vx: 5 };
    checkBounds(obj);
    assert.strictEqual(obj.x, 100);
    assert.strictEqual(obj.y, 100);
    assert.strictEqual(obj.velocity, 5);
    assert.strictEqual(obj.vx, 5);
});

test('checkBounds - exactly on boundaries', () => {
    // Top
    let obj = { x: 100, y: 0, width: 30, height: 30, velocity: -5, vx: 0 };
    checkBounds(obj);
    assert.strictEqual(obj.y, 0);
    assert.strictEqual(obj.velocity, -5); // Should not reset if exactly 0

    // Bottom
    obj = { x: 100, y: canvas.height - 30, width: 30, height: 30, velocity: 5, vx: 0 };
    checkBounds(obj);
    assert.strictEqual(obj.y, canvas.height - 30);
    assert.strictEqual(obj.velocity, 5); // Should not reset if exactly at boundary height

    // Left
    obj = { x: 0, y: 100, width: 30, height: 30, velocity: 0, vx: -5 };
    checkBounds(obj);
    assert.strictEqual(obj.x, 0);
    assert.strictEqual(obj.vx, -5);

    // Right
    obj = { x: canvas.width - 30, y: 100, width: 30, height: 30, velocity: 0, vx: 5 };
    checkBounds(obj);
    assert.strictEqual(obj.x, canvas.width - 30);
    assert.strictEqual(obj.vx, 5);
});
