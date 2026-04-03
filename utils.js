function checkBounds(obj) {
    if (obj.y < 0) { obj.y = 0; obj.velocity = 0; }
    if (obj.y + obj.height > canvas.height) { obj.y = canvas.height - obj.height; if(obj.velocity > 0) obj.velocity = 0; }
    if (obj.x < 0) { obj.x = 0; obj.vx = 0; }
    if (obj.x + obj.width > canvas.width) { obj.x = canvas.width - obj.width; obj.vx = 0; }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { checkBounds };
}
