let playerX = 200;
let playerY = 450;
let playerSize = 30;
let previousPlayerY = playerY;

let playerSpeed = 8;
let frameMargin = 20;
let frameTop = 80;
let frameBottom = 80;

let velocityY = 0;
let gravity = 0.4;
let jumpForce = -12;

//platform
let platformX = 150;
let platformY = 480;
let platformWidth = 100;
let platformHeight = 10;

function setup() {
  createCanvas(400, 600);
}

function draw() {
  // background color
  background(0);

  // frame(Margin)
  gameFrame();
  //platform
  normalPlatform();
  platformCollision();

  // player control
  playerMovement();
  playerBoundary();

  //gravity
  playerGravity();

  //draw player
  character();
}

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
    8,
  );
}

function playerGravity() {
  previousPlayerY = playerY;

  velocityY += gravity;
  playerY += velocityY;
}

function normalPlatform() {
  noStroke();
  fill(255);

  rect(platformX, platformY, platformWidth, platformHeight);
}

function platformCollision() {
  let playerLeft = playerX - playerSize / 2;
  let playerRight = playerX + playerSize / 2;
  let playerBottom = playerY + playerSize / 2;

  let previousBottom = previousPlayerY + playerSize / 2;
  let platformRight = platformX + platformWidth;

  if (
    velocityY > 0 &&
    playerRight > platformX &&
    playerLeft < platformRight &&
    previousBottom <= platformY &&
    playerBottom >= platformY
  ) {
    playerY = platformY - playerSize / 2;
    velocityY = jumpForce;
    if (isMoving === true) {
      velocityY = jumpForce;
    } else {
      velocityY = 0;
    }
  }
}
