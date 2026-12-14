let gameState = "start";
let score = 0;

let bossImages = [];
let currentStage = 0;

let bossY = 300;
let bossSpeed = 0.3;
let bossDirection = 1;

function preload() {
  bossImages[0] = loadImage("assets/boss1.png");
  bossImages[1] = loadImage("assets/boss2.png");
  bossImages[2] = loadImage("assets/boss3.png");
  bossImages[3] = loadImage("assets/boss4.png");
  bossImages[4] = loadImage("assets/boss5.png");
}

function setup() {
  createCanvas(400, 600);
}

function draw() {
  background(0);

  if (gameState === "start") {
    drawStartScreen();
  } else if (gameState === "playing") {
    drawGameplay();
  } else if (gameState === "gameover") {
    drawGameOverScreen();
  }
}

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

function drawGameplay() {
  // Stage transition
  updateStage();

  // Boss animation
  updateBoss();
  drawBoss();

  // Temporary player
  drawHeart(186, 400, 4);

  // Score
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(20);

  text("SCORE: " + floor(score), width / 2, 25);
}

function mousePressed() {
  if (mouseX >= 90 && mouseX <= 310 && mouseY >= 460 && mouseY <= 520) {
    if (gameState === "start" || gameState === "gameover") {
      score = 0;
      gameState = "playing";
    }
  }
}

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

// Temporary testing
function keyPressed() {
  if (gameState === "playing") {
    if (key === " ") {
      score += 10;
    }

    if (key === "g") {
      gameState = "gameover";
    }
  }
}

function drawBoss() {
  push();

  imageMode(CENTER);
  noSmooth();
  tint(255, 100);

  let boss = bossImages[currentStage];
  let bossHeight = 350;
  let bossWidth = (boss.width / boss.height) * bossHeight;

  image(boss, width / 2, bossY, bossWidth, bossHeight);

  pop();
}

function updateBoss() {
  bossY += bossSpeed * bossDirection;

  if (bossY >= 308) {
    bossDirection = -1;
  }

  if (bossY <= 292) {
    bossDirection = 1;
  }
}

function updateStage() {
  currentStage = floor(score / 100) % bossImages.length;
}
