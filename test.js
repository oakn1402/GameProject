//gobal

let playerX = 200;
let playerY = 450;
let playerSize = 30;
let previousPlayerY = playerY;

let playerSpeed = 8;
//frame
let frameMargin = 20;
let frameTop = 80;
let frameBottom = 80;

// player control
let velocityY = 0;
let gravity = 0.4;
let jumpForce = -12;
let isMoving = false;

// Platform data
let platforms = [];

// Scrolling
let scrollThreshold = 220;
let highestPlatformY = 480;

// Score
let score = 0;

// Boss HP
let bossMaxHP = 100;
let bossHP = bossMaxHP;
let stageStartScore = 0;
let damageRate = 1;

// Stage System (OAK)
let currentStage = 1;
let stageHP = [100, 150, 200, 250, 300];

let stageNames = ["TORIEL", "PAPYRUS", "UNDYNE", "ASGORE", "SANS"];

// Game State (E)
let gameState = "start";

// Boss Images (E)
let bossImages = [];

// Boss Animation (E)
let bossY = 300;
let bossSpeed = 0.3;
let bossDirection = 1;

//======================================================
function preload() {
  bossImages[0] = loadImage("assets/boss1.png");
  bossImages[1] = loadImage("assets/boss2.png");
  bossImages[2] = loadImage("assets/boss3.png");
  bossImages[3] = loadImage("assets/boss4.png");
  bossImages[4] = loadImage("assets/boss5.png");
}

//======================================================
function setup() {
  createCanvas(400, 600);
  console.log("Game started!");
}

//======================================================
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

//======================================================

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

  // 5. Gameplay display (OAK +E)
  gameFrame();
  normalPlatform();
  character();

  // 6. User interface (OAK)
  displayScore();
  displayHPBar();
  displayStageName();
}

//======================================================
function character() {
  let s = playerSize / 7;

  drawHeart(playerX - s * 3.5, playerY + playerSize / 2 - s * 6, s);
}

function playerMovement() {
  isMoving = false;

  //AD <> movement
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) {
    playerX -= playerSpeed;
    isMoving = true;
  }
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) {
    playerX += playerSpeed;
    isMoving = true;
  }
}

function playerBoundary() {
  //left boundary
  if (playerX < frameMargin + playerSize / 2) {
    playerX = frameMargin + playerSize / 2;
  }
  //right boundary
  if (playerX > width - frameMargin - playerSize / 2) {
    playerX = width - frameMargin - playerSize / 2;
  }
}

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

function playerGravity() {
  previousPlayerY = playerY;

  velocityY += gravity;
  playerY += velocityY;
}

function generatePlatform(y) {
  let x = random(frameMargin, width - frameMargin - 100);

  let type = random(["normal", "moving", "breaking"]);

  platforms.push(new Platform(x, y, 100, 10, type));

  highestPlatformY = y;
}

function updatePlatforms() {
  for (let i = 0; i < platforms.length; i++) {
    platforms[i].update();
  }
}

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

      //breaking platform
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

class Platform {
  constructor(x, y, w, h, type) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;

    this.type = type;
    this.speed = 2;
  }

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
    //breaking platform dispkay
    if (this.type === "breaking") {
      stroke(40);
      strokeWeight(2);

      line(this.x + 40, this.y, this.x + 45, this.y + 5);

      line(this.x + 45, this.y + 5, this.x + 42, this.y + this.h);
    }
  }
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

function removePlatforms() {
  for (let i = platforms.length - 1; i >= 0; i--) {
    if (platforms[i].y >= height - frameBottom) {
      platforms.splice(i, 1);
    }
  }
}

function displayScore() {
  noStroke();
  fill(255);
  textSize(16);
  textAlign(LEFT, BASELINE);

  text("Score: " + floor(score), 20, 40);
  text("HP: " + ceil(bossHP), 220, 40);
}

function updateBossHP() {
  let stageScore = score - stageStartScore;

  let damage = stageScore / damageRate;

  bossHP = bossMaxHP - damage;

  if (bossHP < 0) {
    bossHP = 0;
  }
}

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
// PIXEL HEART DESIGN (E)
// ==================================================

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

// Boss Character (E)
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

// Boss Animation (E)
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
// START SCREEN (E)
// ==================================================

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

// ==================================================
// START BUTTON (E)
// ==================================================

// ==================================================
// START AND REPLAY BUTTON (OAK + E)
// ==================================================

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

// ==================================================
// GAME OVER SCREEN (E)
// ==================================================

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

// ==================================================
// RESET GAME SYSTEM (OAK)
// ==================================================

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

// Stage Name Display (OAK)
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
// VICTORY SCREEN (OAK)
// ==================================================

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
