// ==================================================
// SECTION 01 - GLOBAL VARIABLES (OAK + E)
// ==================================================

// Player position, size and speed (OAK)
let playerX = 200;
let playerY = 450;
let playerSize = 30;
let previousPlayerY = playerY;
let playerSpeed = 8;

// Game frame (OAK)
let frameMargin = 20;
let frameTop = 80;
let frameBottom = 80;

// Player physics (OAK)
let velocityY = 0;
let gravity = 0.4;
let jumpForce = -12;
let isMoving = false;

// Platform data (OAK)
let platforms = [];

// Scrolling and score (OAK)
let scrollThreshold = 220;
let highestPlatformY = 480;
let score = 0;

// Boss HP and stage (OAK)
let bossMaxHP = 100;
let bossHP = bossMaxHP;
let stageStartScore = 0;
let damageRate = 4;
let currentStage = 1;
let stageHP = [100, 150, 200, 250, 300];
let stageNames = ["TORIEL", "PAPYRUS", "UNDYNE", "ASGORE", "SANS"];

// Game state (E)
let gameState = "start";

// Boss images and animation (E)
let bossImages = [];
let bossY = 300;
let bossSpeed = 0.3;
let bossDirection = 1;

// ==================================================
// SECTION 02 - MAIN GAME SYSTEM (OAK + E)
// ==================================================

// 02.01 preload()
// Load the five boss images before setup. (E)
function preload() {
  bossImages[0] = loadImage("assets/boss1.png");
  bossImages[1] = loadImage("assets/boss2.png");
  bossImages[2] = loadImage("assets/boss3.png");
  bossImages[3] = loadImage("assets/boss4.png");
  bossImages[4] = loadImage("assets/boss5.png");
}

// 02.02 setup()
// Create the game canvas once.
function setup() {
  createCanvas(400, 600);
  console.log("Game started!");
}

// 02.03 draw()
// Choose the current screen using gameState.
function draw() {
  background(0);

  if (gameState === "start") {
    drawStartScreen();
  } else if (gameState === "playing") {
    drawGameplay();
  } else if (gameState === "gameover") {
    drawGameOverScreen();
  } else if (gameState === "victory") {
    drawVictoryScreen();
  }
}

// 02.04 drawGameplay()
// Run gameplay systems in order every playing frame. (OAK + E)
function drawGameplay() {
  // 1. Player and platform physics (OAK)
  updatePlatforms();
  playerMovement();
  playerBoundary();
  playerGravity();
  platformCollision();
  verticalScrolling();

  // 2. Game over detection (SHARED)

  if (playerY - playerSize / 2 >= height - frameBottom) {
    gameState = "gameover";
    drawGameOverScreen();
    return;
  }

  // 3. Boss HP and stage (OAK)
  updateBossHP();
  stageTransition();

  // 4. Background character (E)
  updateBoss();
  drawBoss();

  // 5. Gameplay display (OAK + E)
  gameFrame();
  normalPlatform();
  character();

  // 6. User interface (OAK)
  displayScore();
  displayHPBar();
  displayStageName();
}

// ==================================================
// SECTION 03 - PLAYER CONTROL AND PHYSICS (OAK)
// ==================================================

// 03.01 playerMovement()
// Move left or right using A/D or arrow keys.
function playerMovement() {
  isMoving = false;

  // A/D or left/right arrow movement
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) {
    playerX -= playerSpeed;
    isMoving = true;
  }
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) {
    playerX += playerSpeed;
    isMoving = true;
  }
}

// 03.02 playerBoundary()
// Keep the heart inside the left and right frame edges.
function playerBoundary() {
  // Left boundary
  if (playerX < frameMargin + playerSize / 2) {
    playerX = frameMargin + playerSize / 2;
  }
  // Right boundary
  if (playerX > width - frameMargin - playerSize / 2) {
    playerX = width - frameMargin - playerSize / 2;
  }
}

// 03.03 playerGravity()
// Store the previous Y position, apply gravity and update Y.
function playerGravity() {
  previousPlayerY = playerY;

  velocityY += gravity;
  playerY += velocityY;
}

// 03.04 character()
// Position and scale the pixel heart for gameplay. (OAK + E)
function character() {
  let s = playerSize / 7;

  drawHeart(playerX - s * 3.5, playerY + playerSize / 2 - s * 6, s);
}

// ==================================================
// SECTION 04 - GAME FRAME AND PLATFORMS (OAK)
// ==================================================

// 04.01 gameFrame()
// Draw the boundary of the gameplay area.
function gameFrame() {
  noFill();
  stroke(225);
  strokeWeight(2);

  rect(
    frameMargin,
    frameTop,
    width - frameMargin * 2,
    height - frameTop - frameBottom,
    8
  );
}

// 04.02 Platform (class)
// Class: store platform data, draw each type and update moving platforms.
class Platform {
  // Initialize one platform object.
  constructor(x, y, w, h, type) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;

    this.type = type;
    this.speed = 2;
  }

  // Draw the platform according to its type.
  display() {
    noStroke();

    if (this.type === "moving") {
      fill(174, 118, 237);
    } else if (this.type === "breaking") {
      fill(130);
    } else {
      fill(255);
    }

    rect(this.x, this.y, this.w, this.h);
    // Breaking platform display
    if (this.type === "breaking") {
      stroke(40);
      strokeWeight(2);

      line(this.x + 40, this.y, this.x + 45, this.y + 5);

      line(this.x + 45, this.y + 5, this.x + 42, this.y + this.h);
    }
  }
  // Move a moving platform and reverse direction at the frame edges.
  update() {
    if (this.type === "moving") {
      this.x += this.speed;

      if (this.x <= frameMargin) {
        this.x = frameMargin;
        this.speed = 4;
      }

      if (this.x >= width - frameMargin - this.w) {
        this.x = width - frameMargin - this.w;
        this.speed = -4;
      }
    }
  }
}

// 04.03 generatePlatform()
// Create a platform with a random X position and type.
function generatePlatform(y) {
  let x = random(frameMargin, width - frameMargin - 100);

  let type = random(["normal", "moving", "breaking"]);

  platforms.push(new Platform(x, y, 100, 10, type));

  highestPlatformY = y;
}

// 04.04 updatePlatforms()
// Update every platform in the array.
function updatePlatforms() {
  for (let i = 0; i < platforms.length; i++) {
    platforms[i].update();
  }
}

// 04.05 normalPlatform()
// Display all platform types within the frame.
function normalPlatform() {
  for (let i = 0; i < platforms.length; i++) {
    if (
      platforms[i].y >= frameTop &&
      platforms[i].y + platforms[i].h <= height - frameBottom
    ) {
      platforms[i].display();
    }
  }
}

// 04.06 platformCollision()
// Detect landing; bounce when moving or on a breaking platform.
function platformCollision() {
  let playerLeft = playerX - playerSize / 2;
  let playerRight = playerX + playerSize / 2;
  let playerBottom = playerY + playerSize / 2;

  let previousBottom = previousPlayerY + playerSize / 2;

  for (let i = 0; i < platforms.length; i++) {
    let platformX = platforms[i].x;
    let platformY = platforms[i].y;
    let platformRight = platformX + platforms[i].w;

    if (
      velocityY > 0 &&
      playerRight > platformX &&
      playerLeft < platformRight &&
      previousBottom <= platformY &&
      playerBottom >= platformY
    ) {
      playerY = platformY - playerSize / 2;

      // Breaking platform
      if (platforms[i].type === "breaking") {
        velocityY = jumpForce;
        platforms.splice(i, 1);
      } else if (isMoving === true) {
        velocityY = jumpForce;
      } else {
        velocityY = 0;
      }

      break;
    }
  }
}

// ==================================================
// SECTION 05 - SCROLLING AND SCORE (OAK)
// ==================================================

// 05.01 verticalScrolling()
// Scroll platforms, accumulate score and generate new platforms.
function verticalScrolling() {
  if (playerY < scrollThreshold) {
    let scrollDistance = scrollThreshold - playerY;

    // Calculate score
    score += scrollDistance;

    playerY = scrollThreshold;

    for (let i = 0; i < platforms.length; i++) {
      platforms[i].y += scrollDistance;
    }

    highestPlatformY += scrollDistance;
  }

  // Generate new platforms above the frame
  while (highestPlatformY > frameTop) {
    let newY = highestPlatformY - random(90, 110);

    generatePlatform(newY);
  }

  // Remove platforms below the frame
  removePlatforms();
}

// 05.02 removePlatforms()
// Remove platforms below the frame, iterating backward.
function removePlatforms() {
  for (let i = platforms.length - 1; i >= 0; i--) {
    if (platforms[i].y >= height - frameBottom) {
      platforms.splice(i, 1);
    }
  }
}

// ==================================================
// SECTION 06 - BOSS HP AND STAGE SYSTEM (OAK)
// ==================================================

// 06.01 updateBossHP()
// Calculate boss HP from the score gained in the current stage.
function updateBossHP() {
  let stageScore = score - stageStartScore;

  let damage = stageScore / damageRate;

  bossHP = bossMaxHP - damage;

  if (bossHP < 0) {
    bossHP = 0;
  }
}

// 06.02 stageTransition()
// Advance to the next boss or set the victory state.
function stageTransition() {
  if (bossHP <= 0) {
    if (currentStage < stageHP.length) {
      currentStage += 1;

      stageStartScore = score;

      bossMaxHP = stageHP[currentStage - 1];

      bossHP = bossMaxHP;
    } else {
      gameState = "victory";
    }
  }
}

// ==================================================
// SECTION 07 - GAMEPLAY USER INTERFACE (OAK)
// ==================================================

// 07.01 displayScore()
// Display the total score and current boss HP.
function displayScore() {
  noStroke();
  fill(255);
  textSize(16);
  textAlign(LEFT, BASELINE);

  text("Score: " + floor(score), 20, 40);
  text("HP: " + ceil(bossHP), 220, 40);
}

// 07.02 displayHPBar()
// Draw the HP bar using the remaining HP ratio.
function displayHPBar() {
  let barX = 20;
  let barY = 55;
  let barWidth = width - frameMargin * 2;
  let barHeight = 12;

  // Calculate HP ratio
  let hpRatio = bossHP / bossMaxHP;
  let hpWidth = barWidth * hpRatio;

  // Background bar
  noStroke();
  fill(50);
  rect(barX, barY, barWidth, barHeight);

  // Current HP
  fill(220, 40, 50);
  rect(barX, barY, hpWidth, barHeight);

  // Bar outline
  noFill();
  stroke(255);
  strokeWeight(1);
  rect(barX, barY, barWidth, barHeight);
}

// 07.03 displayStageName()
// Display the current stage number and boss name.
function displayStageName() {
  noStroke();
  textAlign(CENTER, CENTER);

  // Stage number
  fill(150);
  textSize(12);
  text("STAGE " + currentStage, width / 2, 545);

  // Boss name
  fill(255);
  textSize(24);
  text(stageNames[currentStage - 1], width / 2, 570);
}

// ==================================================
// SECTION 08 - CHARACTER ART AND ANIMATION (E)
// ==================================================

// 08.01 drawHeart()
// Draw a scalable red pixel heart from rectangles.
function drawHeart(x, y, s) {
  noStroke();
  fill(255, 0, 0);

  rect(x + s, y, s * 1.5, s);
  rect(x + s * 4.5, y, s * 1.5, s);

  rect(x, y + s, s * 7, s * 2);
  rect(x + s, y + s * 3, s * 5, s);
  rect(x + s * 2, y + s * 4, s * 3, s);
  rect(x + s * 3, y + s * 5, s, s);
}

// 08.02 drawBoss()
// Draw the current boss image behind gameplay.
function drawBoss() {
  push();

  imageMode(CENTER);
  noSmooth();
  tint(255, 100);

  let boss = bossImages[currentStage - 1];

  let bossHeight = 350;
  let bossWidth = (boss.width / boss.height) * bossHeight;

  image(boss, width / 2, bossY, bossWidth, bossHeight);

  pop();
}

// 08.03 updateBoss()
// Animate the boss moving gently up and down.
function updateBoss() {
  bossY += bossSpeed * bossDirection;

  if (bossY >= 308) {
    bossDirection = -1;
  }

  if (bossY <= 292) {
    bossDirection = 1;
  }
}

// ==================================================
// SECTION 09 - GAME SCREENS (OAK + E)
// ==================================================

// 09.01 drawStartScreen()
// Draw the title, heart and START button. (E)
function drawStartScreen() {
  background(0);

  // Game title
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(40);

  text("SOUL", width / 2, 140);
  text("ASCENSION", width / 2, 185);

  // Red pixel heart
  drawHeart(130, 260, 20);

  // Start button
  noFill();
  stroke(255);
  strokeWeight(2);
  rect(90, 460, 220, 60);

  // Start button text
  noStroke();
  fill(255);
  textSize(28);
  text("START", width / 2, 490);
}

// 09.02 drawGameOverScreen()
// Show the losing screen, final score and REPLAY button. (E)
function drawGameOverScreen() {
  background(0);

  // Game over title
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(45);
  text("GAME OVER", width / 2, 150);

  // Red pixel heart
  drawHeart(158, 220, 12);

  // Final score
  fill(255);
  textSize(22);
  text("FINAL SCORE", width / 2, 350);

  textSize(36);
  text(floor(score), width / 2, 395);

  // Replay button
  noFill();
  stroke(255);
  strokeWeight(2);
  rect(90, 460, 220, 60);

  // Replay button text
  noStroke();
  fill(255);
  textSize(28);
  text("REPLAY", width / 2, 490);
}

// 09.03 drawVictoryScreen()
// Show the winning screen, final score and REPLAY button. (OAK)
function drawVictoryScreen() {
  background(0);

  // Victory title
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(46);
  text("YOU WIN!", width / 2, 130);

  textSize(15);
  text("ALL BOSSES DEFEATED", width / 2, 170);

  // Red pixel heart
  drawHeart(144, 210, 16);

  // Final score
  fill(255);
  textSize(22);
  text("FINAL SCORE", width / 2, 350);

  textSize(36);
  text(floor(score), width / 2, 395);

  // Replay button
  noFill();
  stroke(255);
  strokeWeight(2);
  rect(90, 460, 220, 60);

  // Replay button text
  noStroke();
  fill(255);
  textSize(28);
  text("REPLAY", width / 2, 490);
}

// ==================================================
// SECTION 10 - START, REPLAY AND RESET (OAK + E)
// ==================================================

// 10.01 mousePressed()
// Detect START or REPLAY clicks on the three menu screens. (OAK + E)
function mousePressed() {
  if (mouseX >= 90 && mouseX <= 310 && mouseY >= 460 && mouseY <= 520) {
    if (
      gameState === "start" ||
      gameState === "gameover" ||
      gameState === "victory"
    ) {
      resetGame();
    }
  }
}

// 10.02 resetGame()
// Reset the player, score, stage, animation and platforms. (OAK)
function resetGame() {
  // 1. Reset player
  playerX = 200;
  playerY = 450;
  previousPlayerY = playerY;
  velocityY = 0;
  isMoving = false;

  // 2. Reset scrolling and score
  highestPlatformY = 480;
  score = 0;

  // 3. Reset boss HP and stage
  currentStage = 1;
  stageStartScore = 0;
  bossMaxHP = stageHP[0];
  bossHP = bossMaxHP;

  // 4. Reset boss animation
  bossY = 300;
  bossDirection = 1;

  // 5. Reset platforms
  platforms = [];

  // Starting platform
  platforms.push(new Platform(150, 480, 100, 10, "normal"));

  // Generate new platforms
  let y = 480;

  for (let i = 0; i < 3; i++) {
    y -= random(90, 110);
    generatePlatform(y);
  }

  // 6. Start gameplay
  gameState = "playing";
}
