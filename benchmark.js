const iterations = 10000000;
let bird = {x: 100, y: 100};
let enemyBird = {x: 200, y: 200};

console.time('original');
let count1 = 0;
for (let i = 0; i < iterations; i++) {
    const dist = Math.sqrt(Math.pow(bird.x - enemyBird.x, 2) + Math.pow(bird.y - enemyBird.y, 2));
    if (dist < 150) {
        count1++;
    }
}
console.timeEnd('original');

console.time('optimized');
let count2 = 0;
for (let i = 0; i < iterations; i++) {
    const dx = bird.x - enemyBird.x;
    const dy = bird.y - enemyBird.y;
    const distSq = dx * dx + dy * dy;
    if (distSq < 22500) {
        count2++;
    }
}
console.timeEnd('optimized');

console.log('Results match:', count1 === count2);
