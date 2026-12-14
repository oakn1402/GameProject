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
let damageRate = 10;

let currentStage = 1;
let stageHP = [100, 150, 200];

/////////////////////////////////////////////////////////////
function setup() {
  createCanvas(400, 600);
  console.log("Game started!");

  // Starting platform
  platforms.push(new Platform(150, 480, 100, 10, "normal"));

  // Random platforms
  let y = 480;
  for (let i = 0; i < 3; i++) {
    y -= random(90, 110);

    generatePlatform(y);
  }
}

/////////////////////////////////////////////////////////////////

function draw() {
  // 1. Background and Game Frame
  background(0);
  gameFrame();

  // 2. Platform Movement
  updatePlatforms();

  // 3. Player Control and Physics
  playerMovement();
  playerBoundary();
  playerGravity();

  // 4. Collision Detection
  platformCollision();

  // 5. Scrolling and Score System
  verticalScrolling();

  // 6. Boss HP and Stage System
  updateBossHP();
  stageTransition();

  // 7. Gameplay Display
  normalPlatform();
  character();

  // 8. User Interface (UI)
  displayScore();
  displayHPBar();
}

/////////////////////////////////////////////////////////////
function character() {
  noStroke();
  fill(255, 0, 0);
  circle(playerX, playerY, playerSize);
  // base character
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

  text("Score: " + floor(score), 20, 40);
  text("HP: " + ceil(bossHP), 220, 40);
  text("Stage: " + currentStage, 20, 545);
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
  if (bossHP <= 0 && currentStage < stageHP.length) {
    currentStage += 1;

    stageStartScore = score;

    bossMaxHP = stageHP[currentStage - 1];

    bossHP = bossMaxHP;
  }
}
