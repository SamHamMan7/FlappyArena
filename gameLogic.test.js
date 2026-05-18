const { describe, it } = require('node:test');
const assert = require('node:assert');
const { takeDamage } = require('./gameLogic.js');

describe('takeDamage functionality', () => {
  it('reduces player health', () => {
    global.playerHealth = 100;
    global.gameOver = false;
    global.updateHealthUI = () => {};
    takeDamage(20);
    assert.strictEqual(global.playerHealth, 80);
    assert.strictEqual(global.gameOver, false);
  });

  it('sets game over when health hits exactly 0', () => {
    global.playerHealth = 20;
    global.gameOver = false;
    global.updateHealthUI = () => {};
    takeDamage(20);
    assert.strictEqual(global.playerHealth, 0);
    assert.strictEqual(global.gameOver, true);
  });

  it('bounds health at 0 and sets game over when health drops below 0', () => {
    global.playerHealth = 5;
    global.gameOver = false;
    global.updateHealthUI = () => {};
    takeDamage(10);
    assert.strictEqual(global.playerHealth, 0);
    assert.strictEqual(global.gameOver, true);
  });
});
