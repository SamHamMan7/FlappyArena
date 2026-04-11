const DASH_COOLDOWN_TIME = 1500;

function handleDash() {
    if (bird.isStunned) return;

    let dashPct = 100;
    if (dashCooldown > 0) {
        dashCooldown -= 16;
        dashPct = ((DASH_COOLDOWN_TIME - dashCooldown) / DASH_COOLDOWN_TIME) * 100;
        dashBar.style.width = dashPct + "%";
    } else {
        dashReady = true;
        dashPct = 100;
        if (dashBar.style.width !== "100%") dashBar.style.width = "100%";
    }

    if (dashPct >= 100) {
        dashBar.style.backgroundColor = "orange";
        dashText.style.color = "orange";
        dashText.innerText = "DASH READY";
    } else {
        dashBar.style.backgroundColor = "yellow";
        dashText.innerText = "";
    }

    if (keys.s && dashReady && !bird.isShotgunning) {
        dashCooldown = DASH_COOLDOWN_TIME;
        dashReady = false;
        dashBar.style.width = "0%";
        dashBar.style.backgroundColor = "yellow";
        dashText.innerText = "";
        bird.isDashing = true;
        const dashForce = 50;
        const dir = bird.direction === "right" ? 1 : -1;
        bird.vx = dir * dashForce;
        bird.velocity = 0;
        setTimeout(() => { bird.isDashing = false; }, 200);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        handleDash,
        DASH_COOLDOWN_TIME
    };
}
