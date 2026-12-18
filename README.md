# Flappy Arena

**A browser fighting game with Flappy Bird physics.** You fly with gravity and flaps, fight one AI bird with a sword and a shotgun, and score bonus points for "Epics" like parries and falling crits. It is plain HTML5 Canvas and JavaScript, with no build step and no dependencies.

![Flappy Arena start screen with controls and the Epics scoring panel](assets/start-screen.png)

> **Status:** `FlappyArena.html` on `main` currently crashes when you press Play, because of two merge regressions (see [Known issues](#known-issues)). The full Dec 2025 version of `FlappyArena.html` at commit [`4574695`](https://github.com/SamHamMan7/FlappyArena/blob/4574695/FlappyArena.html) runs without errors, and so does the older `flappyarena64.html` (no shotgun).

---

## Features

- **Flappy physics combat.** Gravity is 0.8 px/frame², a flap is -6 and horizontal speed is 5. Both birds fall under the same gravity (the AI moves at 6 and flaps at -8.4), and both get knocked around by recoil.
- **Melee and ranged.** A sword with a 200° hit arc, a dash, and a 24-pellet shotgun that stuns.
- **An AI opponent** that predicts where you will be, telegraphs its dashes, and fires shotgun volleys on a random timer (details below).
- **"Epics" bonus scoring** for skillful plays, with floating combat text.
- **Healing.** A heal bar fills when you land attacks and Epics. Press E when it is full to recover 20 HP.
- **HUD.** Health and heal bars, plus dash, attack and shotgun cooldown bars, and a "STUNNED!" overlay.

### Controls

| Key | Action |
|---|---|
| `W` | Flap (jump) |
| `A` / `D` | Move left / right |
| `S` | Dash |
| `Space` | Sword attack |
| `R` | Shotgun |
| `E` | Heal (when the heal bar is full) |

### Epics (bonus scoring)

| Epic | Points | How |
|---|---|---|
| BLOCK! | +5 | Deflect an enemy pellet with your sword |
| CRIT! | +40 | Land a sword hit while falling (fall of 100 px or more) |
| SLICE! | +50 | Land a sword hit while dashing |
| PARRY! | +60 | Meet the enemy's sword swing with your own |
| MEGA CRIT! | +320 | Land a sword hit after falling 800 px or more (the in-game tip says to stun the enemy first) |

A plain sword hit is worth +30. A pellet hit on the enemy is +5, and you also earn 5/60 points per frame (5 per second at 60 fps) just for surviving.

---

## How it works

### Enemy AI (`moveEnemyBird`, `handleEnemyShot`, `shootBullets`)

The opponent is a hand-written, rule-based AI that runs once per frame:

- **Predictive chasing.** It aims at where the player *will be*, not where they are now. That point is the player's position plus velocity × 15 frames. It moves sideways toward that point, and it flaps when the predicted point is above it.
- **Telegraphed dash attack.** Each frame there is a 1% chance to start a dash, with a 2.5 s cooldown. The bird first shows a 500 ms warning. Then it launches straight at the player along `atan2(dy, dx)` with force 50, and swings its sword 500 ms later. A hit from the player during the warning cancels the dash.
- **Shotgun volleys.** Every 5-7 s (random) the enemy flashes, then fires 24 pellets in a random ±7.5° spread at speed 18.75.
- **Knockback handling.** When the enemy is moving faster than its normal speed cap (because it was hit or is dashing), it stops steering and just follows physics until it slows down.

```mermaid
sequenceDiagram
    participant AI as Enemy bird
    participant P as Player
    Note over AI: every frame: chase predicted position (pos + vel x 15)
    AI->>AI: 1% roll and dash cooldown (2.5 s) ready
    Note over AI: telegraph (500 ms)
    alt player hits during the telegraph
        P-->>AI: dash cancelled
    else
        AI->>P: dash along atan2 to the player
        Note over AI: 500 ms later
        AI->>P: follow-up sword swing (ENEMY SLICE, 50 dmg)
    end
```

### Combat

- **Arc-based hit detection.** A sword hit needs two things: the target is within a 120 px radius, and the angle from `atan2` is within ±100° of the way the attacker is facing (200° in total). When facing left, the x-axis is mirrored, so one angle check works for both directions. The same check handles sword hits and deflecting pellets. A parry only needs both swords swinging within 150 px of each other.
- **Fall-distance crits.** Each bird remembers the height where it started falling (`fallStartY`). A hit while falling becomes a CRIT at 100 px of fall or more, and a MEGA CRIT at 800 px or more.
- **Stun.** A shotgun pellet stuns its target for 150 frames (with particle effects) if the two birds are within 650 px of each other when it lands. This works both ways. A stunned bird takes only 30% of the normal knockback.
- **Damage.** An enemy sword hit does 30 damage, a crit 40, a dash slice 50, and a pellet 5. After a sword hit you are invulnerable for 1 s.

### Engineering notes

- **Squared-distance comparisons.** The range checks in `checkParry`, `handleEnemyAttack`, `checkBulletCollisions` and the sword-hit functions compare `dx*dx + dy*dy` against squared thresholds (for example the precomputed `SWORD_HIT_RADIUS_SQ`). They no longer call `Math.sqrt`/`Math.pow`. `benchmark.js` compares the two styles over 10M iterations and checks that both give the same result. On Node 24 the timing difference was within run-to-run noise.
- **Testable modules.** `checkBounds` (in `utils.js`) and `takeDamage` (in `gameLogic.js`) were moved out of the single HTML file into small modules. They work as browser globals and also as CommonJS exports, so Node can unit-test them.
- **Tunable constants.** All gameplay numbers (gravity, ranges, cooldowns, stun length, shotgun timings) are in one block of constants near the top of the script.
- **Security.** External links use `rel="noopener noreferrer"` to prevent reverse tabnabbing.

---

## Quick start

There is nothing to install. Clone the repo and open a file in a browser:

```bash
git clone https://github.com/SamHamMan7/FlappyArena.git
cd FlappyArena
# open flappyarena64.html in your browser, or check out 4574695 for the full version
# (FlappyArena.html on main: see Known issues)
```

### Tests

The tests use Node's built-in test runner (`node:test`), so there is no `package.json` and nothing to install. Tested with Node 24:

```bash
node --test          # unit tests for checkBounds, takeDamage, handleDash
node test_game.js    # smoke test: loads the game script with a mocked DOM
node benchmark.js    # sqrt vs squared-distance micro-benchmark
```

Current result on `main`: **15 tests, 10 pass, 5 fail.** All the `checkBounds` and `takeDamage` tests pass. The 5 `handleDash` tests fail because `handleDash` is missing from `gameLogic.js` (see below).

---

## Project structure

```
FlappyArena.html      "Flappy Arena 76": current version (~1350 lines, HTML + CSS + JS)
flappyarena64.html    "Flappy Arena 64": original version (~770 lines)
gameLogic.js          takeDamage (shared by the browser and Node tests)
utils.js              checkBounds (keeps a bird inside the canvas)
*.test.js             node:test unit tests
test_game.js          smoke test that evaluates the game script with a mocked DOM
benchmark.js          distance-check micro-benchmark
assets/               README images
```

---

## Known issues

Two merges in May 2026 broke `FlappyArena.html` on `main`:

1. **`range is not defined` in `handleEnemyAttack`.** The line `const range = ENEMY_ATTACK_RANGE;` was lost when two optimization PRs were merged, so `const rangeSq = range * range;` throws on the first frame. Fix: use the existing `ENEMY_ATTACK_RANGE_SQ` constant.
2. **`handleDash` is not defined.** `handleDash()` and `DASH_COOLDOWN_TIME` were moved into `gameLogic.js` (commit `1ec1fb5`). A later merge reset that file, so the game loop and `handleDash.test.js` can no longer find them. Fix: restore them from `git show 1ec1fb5:gameLogic.js`.

`test_game.js` does not catch either bug, because it only evaluates the script and never runs a frame.

## Roadmap

- [ ] Fix the two merge regressions above (all 15 tests should then pass)
- [ ] Add a GitHub Actions workflow that runs `node --test` on every PR
- [ ] Extend the smoke test so it runs a few frames of the game loop
- [ ] Publish a playable build with GitHub Pages
- [ ] Record a gameplay GIF for this README

---

## Author

Made by **Samuel Gu** ([@SamHamMan7](https://github.com/SamHamMan7)), who posts as *limebotMC* on [YouTube](https://youtube.com/@limebotMC). This is original work, not a fork.
