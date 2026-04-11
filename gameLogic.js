function takeDamage(amount) {
    playerHealth -= amount;
    updateHealthUI();
    if (playerHealth <= 0) { playerHealth = 0; gameOver = true; }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { takeDamage };
}
