// Game variables
let canvas, ctx;
let gameMode = '';
let isGameRunning = false;
let animationId;

// Game objects
const ball = {
    x: 400,
    y: 250,
    radius: 12,
    speedX: 5,
    speedY: 5,
    color: '#fff',
    glowColor: 'rgba(255, 255, 255, 0.8)',
    trail: []
};

const paddle1 = {
    x: 20,
    y: 200,
    width: 15,
    height: 100,
    speed: 8,
    color: '#667eea',
    glowColor: 'rgba(102, 126, 234, 0.6)'
};

const paddle2 = {
    x: 765,
    y: 200,
    width: 15,
    height: 100,
    speed: 8,
    color: '#f093fb',
    glowColor: 'rgba(240, 147, 251, 0.6)'
};

// Particle system for effects
let particles = [];

// Scores
let score1 = 0;
let score2 = 0;

// Key states
const keys = {};

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Keyboard event listeners
    document.addEventListener('keydown', (e) => {
        keys[e.key] = true;
        
        // ESC to return to menu
        if (e.key === 'Escape') {
            returnToMenu();
        }
    });
    
    document.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });
});

// Start game function
function startGame(mode) {
    gameMode = mode;
    
    // Hide menu and show game elements
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('scoreBoard').classList.remove('hidden');
    document.getElementById('gameCanvas').classList.remove('hidden');
    document.getElementById('controlsInfo').classList.remove('hidden');
    
    // Update player 2 label based on mode
    const player2Label = document.getElementById('player2Label');
    const player2Controls = document.getElementById('player2Controls');
    
    if (mode === 'pvc') {
        player2Label.textContent = 'Computer: ';
        player2Controls.textContent = 'Computer controls automatically';
    } else {
        player2Label.textContent = 'Player 2: ';
        player2Controls.textContent = 'Player 2: ↑ (up) / ↓ (down)';
    }
    
    // Reset scores
    score1 = 0;
    score2 = 0;
    updateScore();
    
    // Reset ball and paddles
    resetBall();
    resetPaddles();
    
    // Clear particles
    particles = [];
    
    // Start game loop
    isGameRunning = true;
    gameLoop();
}

// Game loop
function gameLoop() {
    if (!isGameRunning) return;
    
    update();
    draw();
    
    animationId = requestAnimationFrame(gameLoop);
}

// Update game state
function update() {
    // Move paddles
    movePaddles();
    
    // Update ball trail
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 10) {
        ball.trail.shift();
    }
    
    // Move ball
    ball.x += ball.speedX;
    ball.y += ball.speedY;
    
    // Ball collision with top and bottom walls
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
        ball.speedY = -ball.speedY;
        createWallCollisionEffect(ball.x, ball.y < canvas.height / 2 ? 0 : canvas.height);
    }
    
    // Ball collision with paddles
    if (checkPaddleCollision(paddle1)) {
        ball.speedX = Math.abs(ball.speedX);
        createPaddleCollisionEffect(paddle1.x + paddle1.width, ball.y, paddle1.color);
        
        // Add some variation based on where ball hits paddle
        const intersectY = (paddle1.y + paddle1.height / 2) - ball.y;
        ball.speedY = intersectY * 0.3;
    }
    
    if (checkPaddleCollision(paddle2)) {
        ball.speedX = -Math.abs(ball.speedX);
        createPaddleCollisionEffect(paddle2.x, ball.y, paddle2.color);
        
        // Add some variation based on where ball hits paddle
        const intersectY = (paddle2.y + paddle2.height / 2) - ball.y;
        ball.speedY = intersectY * 0.3;
    }
    
    // Score points
    if (ball.x < 0) {
        score2++;
        updateScore();
        createScoreEffect(canvas.width / 2, canvas.height / 2, 'Player 2 Scores!');
        resetBall();
    } else if (ball.x > canvas.width) {
        score1++;
        updateScore();
        createScoreEffect(canvas.width / 2, canvas.height / 2, 'Player 1 Scores!');
        resetBall();
    }
    
    // Update particles
    updateParticles();
}

// Create particle effect for wall collision
function createWallCollisionEffect(x, y) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            life: 1,
            color: '#fff'
        });
    }
}

// Create particle effect for paddle collision
function createPaddleCollisionEffect(x, y, color) {
    for (let i = 0; i < 12; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 1,
            color: color
        });
    }
}

// Create score effect
function createScoreEffect(x, y, text) {
    for (let i = 0; i < 20; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1.5,
            color: `hsl(${Math.random() * 360}, 100%, 70%)`
        });
    }
}

// Update particles
function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

// Move paddles based on input
function movePaddles() {
    // Player 1 controls (W/S)
    if (keys['w'] || keys['W']) {
        paddle1.y -= paddle1.speed;
    }
    if (keys['s'] || keys['S']) {
        paddle1.y += paddle1.speed;
    }
    
    // Player 2 controls or AI
    if (gameMode === 'pvp') {
        if (keys['ArrowUp']) {
            paddle2.y -= paddle2.speed;
        }
        if (keys['ArrowDown']) {
            paddle2.y += paddle2.speed;
        }
    } else {
        // Simple AI
        const paddleCenter = paddle2.y + paddle2.height / 2;
        if (paddleCenter < ball.y - 35) {
            paddle2.y += paddle2.speed * 0.7;
        } else if (paddleCenter > ball.y + 35) {
            paddle2.y -= paddle2.speed * 0.7;
        }
    }
    
    // Keep paddles within canvas bounds
    paddle1.y = Math.max(0, Math.min(canvas.height - paddle1.height, paddle1.y));
    paddle2.y = Math.max(0, Math.min(canvas.height - paddle2.height, paddle2.y));
}

// Check collision between ball and paddle
function checkPaddleCollision(paddle) {
    return ball.x - ball.radius < paddle.x + paddle.width &&
           ball.x + ball.radius > paddle.x &&
           ball.y - ball.radius < paddle.y + paddle.height &&
           ball.y + ball.radius > paddle.y;
}

// Draw everything
function draw() {
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#0f3460');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line with glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    
    // Draw ball trail
    ball.trail.forEach((pos, index) => {
        const alpha = index / ball.trail.length;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, ball.radius * alpha * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.3})`;
        ctx.fill();
        ctx.closePath();
    });
    
    // Draw paddles with glow effect
    drawPaddleWithGlow(paddle1);
    drawPaddleWithGlow(paddle2);
    
    // Draw ball with glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = ball.glowColor;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    const ballGradient = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, ball.radius);
    ballGradient.addColorStop(0, '#fff');
    ballGradient.addColorStop(1, '#e0e0e0');
    ctx.fillStyle = ballGradient;
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0;
    
    // Draw particles
    particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.closePath();
    });
    ctx.globalAlpha = 1;
}

// Draw paddle with glow effect
function drawPaddleWithGlow(paddle) {
    ctx.shadowBlur = 15;
    ctx.shadowColor = paddle.glowColor;
    
    const paddleGradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
    paddleGradient.addColorStop(0, paddle.color);
    paddleGradient.addColorStop(1, adjustColor(paddle.color, -30));
    
    ctx.fillStyle = paddleGradient;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    
    // Add border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(paddle.x, paddle.y, paddle.width, paddle.height);
    
    ctx.shadowBlur = 0;
}

// Helper function to adjust color brightness
function adjustColor(color, amount) {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.speedY = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.trail = [];
}

// Reset paddles to initial positions
function resetPaddles() {
    paddle1.y = canvas.height / 2 - paddle1.height / 2;
    paddle2.y = canvas.height / 2 - paddle2.height / 2;
}

// Update score display
function updateScore() {
    document.getElementById('score1').textContent = score1;
    document.getElementById('score2').textContent = score2;
}

// Return to main menu
function returnToMenu() {
    isGameRunning = false;
    cancelAnimationFrame(animationId);
    
    // Show menu and hide game elements
    document.getElementById('menu').classList.remove('hidden');
    document.getElementById('scoreBoard').classList.add('hidden');
    document.getElementById('gameCanvas').classList.add('hidden');
    document.getElementById('controlsInfo').classList.add('hidden');
}
