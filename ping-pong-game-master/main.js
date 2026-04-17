const rod = document.querySelectorAll(".rod");
const ball = document.getElementById("ball");
const currentScoreEl = document.getElementById("currentScore");
const highestScoreEl = document.getElementById("highestScore");

const innerWidth = window.innerWidth;
const innerHeight = window.innerHeight;

const rodWidth = 150;
const rodHeight = 22;
const ballWidth = 20;

let paddleX = (innerWidth - rodWidth) / 2;
let ballX = innerWidth / 2;
let ballY = innerHeight / 2;
let ballSpeedX = 3;
let ballSpeedY = 3;

let currentScore = 0;
let highestScore = localStorage.getItem('pingPongHighScore') ? parseInt(localStorage.getItem('pingPongHighScore')) : 0;

// Display highest score on page load
highestScoreEl.textContent = highestScore;

// CRITICAL: Set initial positions with explicit style properties
rod[0].style.left = paddleX + "px";
rod[0].style.top = "0px";
rod[1].style.left = paddleX + "px";
rod[1].style.top = (innerHeight - rodHeight) + "px";

ball.style.left = ballX + "px";
ball.style.top = ballY + "px";

console.log("=== GAME INITIALIZED ===");
console.log("Window:", innerWidth, "x", innerHeight);
console.log("Paddle width:", rodWidth, "height:", rodHeight);
console.log("Top paddle Y: 0");
console.log("Bottom paddle Y:", (innerHeight - rodHeight));

ball.style.left = ballX + "px";
ball.style.top = ballY + "px";

console.log("Game started! Paddle X:", paddleX);
console.log("Highest Score:", highestScore);
console.log("Window size:", innerWidth, "x", innerHeight);

// Track keys being pressed
const keys = {};

window.addEventListener("keydown", function(e) {
  if (e.key === "ArrowLeft") {
    keys.left = true;
    e.preventDefault();
  }
  if (e.key === "ArrowRight") {
    keys.right = true;
    e.preventDefault();
  }
});

window.addEventListener("keyup", function(e) {
  if (e.key === "ArrowLeft") {
    keys.left = false;
  }
  if (e.key === "ArrowRight") {
    keys.right = false;
  }
});

// Main game loop
let frameCount = 0;
setInterval(function() {
  frameCount++;
  
  // Handle paddle movement continuously
  if (keys.left && paddleX > 0) {
    paddleX -= 7;
    rod[0].style.left = paddleX + "px";
    rod[1].style.left = paddleX + "px";
  }
  
  if (keys.right && paddleX < innerWidth - rodWidth) {
    paddleX += 7;
    rod[0].style.left = paddleX + "px";
    rod[1].style.left = paddleX + "px";
  }
  
  // Update ball position
  ballX += ballSpeedX;
  ballY += ballSpeedY;
  
  ball.style.left = ballX + "px";
  ball.style.top = ballY + "px";
  
  // Bounce off walls
  if (ballX <= 0 || ballX + ballWidth >= innerWidth) {
    ballSpeedX *= -1;
  }
  
  // FIXED paddle positions - calculated fresh each frame
  const topPaddleY = 0;
  const bottomPaddleY = innerHeight - rodHeight;
  const topPaddleBottom = topPaddleY + rodHeight;
  const bottomPaddleTop = bottomPaddleY;
  
  // Simple AABB collision detection
  function checkCollision(ballLeft, ballRight, ballTop, ballBottom, paddleLeft, paddleRight, paddleTop, paddleBottom) {
    return !(ballRight < paddleLeft || ballLeft > paddleRight || ballBottom < paddleTop || ballTop > paddleBottom);
  }
  
  // TOP PADDLE collision - ball moving UP (from below)
  if (ballSpeedY < 0) {  // Ball moving UP
    if (checkCollision(ballX, ballX + ballWidth, ballY, ballY + ballWidth, 
                       paddleX, paddleX + rodWidth, topPaddleY, topPaddleBottom)) {
      console.log("🎯 TOP HIT! Ball Y=" + Math.round(ballY) + "-" + Math.round(ballY + ballWidth) + ", Paddle Y=" + topPaddleY + "-" + topPaddleBottom);
      ballSpeedY = Math.abs(ballSpeedY) + 0.5;  // Make it positive (go DOWN)
      ballY = topPaddleBottom + 1;
      currentScore++;
      currentScoreEl.textContent = currentScore;
      
      if (currentScore > highestScore) {
        highestScore = currentScore;
        highestScoreEl.textContent = highestScore;
        localStorage.setItem('pingPongHighScore', highestScore);
      }
    }
  }
  
  // BOTTOM PADDLE collision - ball moving DOWN (from above)
  if (ballSpeedY > 0) {  // Ball moving DOWN
    if (checkCollision(ballX, ballX + ballWidth, ballY, ballY + ballWidth, 
                       paddleX, paddleX + rodWidth, bottomPaddleTop, bottomPaddleTop + rodHeight)) {
      console.log("🎯 BOTTOM HIT! Ball Y=" + Math.round(ballY) + "-" + Math.round(ballY + ballWidth) + ", Paddle Y=" + bottomPaddleTop + "-" + (bottomPaddleTop + rodHeight));
      ballSpeedY = -Math.abs(ballSpeedY) - 0.5;  // Make it negative (go UP)
      ballY = bottomPaddleTop - ballWidth - 1;
      currentScore++;
      currentScoreEl.textContent = currentScore;
      
      if (currentScore > highestScore) {
        highestScore = currentScore;
        highestScoreEl.textContent = highestScore;
        localStorage.setItem('pingPongHighScore', highestScore);
      }
    }
  }
  
  // Debug log every 40 frames
  if (frameCount % 40 === 0) {
    console.log("Ball: (" + Math.round(ballX) + "," + Math.round(ballY) + "-" + Math.round(ballY + ballWidth) + ") speed=" + ballSpeedY.toFixed(1));
    console.log("Paddles: Top Y=" + topPaddleY + "-" + topPaddleBottom + ", Bot Y=" + Math.round(bottomPaddleTop) + "-" + Math.round(bottomPaddleTop + rodHeight));
    console.log("Paddle X: " + Math.round(paddleX) + "-" + Math.round(paddleX + rodWidth));
  }
  
  
  
  // Reset ball if out of bounds
  if (ballY < -50 || ballY > innerHeight + 50) {
    ballX = innerWidth / 2;
    ballY = innerHeight / 2;
    ballSpeedX = 3;
    ballSpeedY = 3;
    currentScore = 0;
    currentScoreEl.textContent = currentScore;
    console.log("Ball out of bounds! Game reset. Score: 0");
  }
}, 20);
