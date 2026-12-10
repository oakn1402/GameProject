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

function setup() {
  createCanvas(400, 600);
  console.log("Game started!");

  platforms.push(new Platform(150, 480, 100, 10, "normal"));
  platforms.push(new Platform(240, 365, 100, 10, "moving"));
  platforms.push(new Platform(100, 250, 100, 10, "breaking"));
}

function draw() {
  // background color
  background(0);

  // frame(Margin)
  gameFrame();
  //platform
  normalPlatform();

  // player control
  playerMovement();
  playerBoundary();
  //gravity
  playerGravity();

  //check collision
  platformCollision();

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
    8
  );
}

function playerGravity() {
  previousPlayerY = playerY;

  velocityY += gravity;
  playerY += velocityY;
}

function normalPlatform() {
  for (let i = 0; i < platforms.length; i++) {
    platforms[i].update();
    platforms[i].display();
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

      // move= autojump
      if (isMoving === true) {
        velocityY = jumpForce;

        if (platforms[i].type === "breaking") {
          platforms.splice(i, 1);
        }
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
    if (this.type === "breaking") {
      stroke(40);
      strokeWeight(2);

      line(this.x + 20, this.y, this.x + 25, this.y + 5);

      line(this.x + 25, this.y + 5, this.x + 22, this.y + this.h);
    }
  }
  update() {
    if (this.type === "moving") {
      this.x += this.speed;

      if (this.x <= frameMargin) {
        this.x = frameMargin;
        this.speed = 2;
      }

      if (this.x >= width - frameMargin - this.w) {
        this.x = width - frameMargin - this.w;
        this.speed = -2;
      }
    }
  }
}
