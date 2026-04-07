const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelDisplay = document.getElementById('levelDisplay');
const instruction = document.getElementById('instruction');
const energyBar = document.getElementById('energyBar');
// --- Game State ---
let isHolding = false;
let gameOver = false;
let win = false;
let gameStarted = false;
let level = 1;
let time = 0;
let energy = 100;
const drainRate = 0.6;
const rechargeRate = 0.25;
const player = { x: 50, y: 200, radius: 10, speed: 3.5, color: "#00d4ff" };
let obstacles = [];
function createLevel(lvl) {
obstacles = [];
const isBoss = (lvl % 5 === 0);
if (isBoss) {
// BOSS LEVEL: The Crushing Jaws
obstacles.push({ x: 380, w: 45, h: 200, type: "top", offset: 0 });
obstacles.push({ x: 380, w: 45, h: 200, type: "bottom", offset: 0 });
obstacles.push({ x: 600, w: 45, h: 200, type: "top", offset: Math.PI });
obstacles.push({ x: 600, w: 45, h: 200, type: "bottom", offset: Math.PI });
instruction.innerText = "BOSS ENCOUNTER: THE JAWS";
} else {
const count = 2 + Math.min(lvl, 5);
for (let i = 0; i < count; i++) {
obstacles.push({
x: 400 + (i * (500 / count)),
w: 15, h: 100, offset: i * 1.5, type: "wave"
});
}
instruction.innerText = "SYSTEM READY";
}
}
createLevel(level);
// --- Input Handling ---
const startAction = (e) => {
if (e) e.preventDefault();
if (gameOver) { resetGame(); return; }
if (!gameStarted && !win) gameStarted = true;
isHolding = true;
};

canvas.addEventListener('mousedown', startAction);
window.addEventListener('mouseup', () => isHolding = false);
window.addEventListener('keydown', (e) => { if(e.code === 'Space') startAction(e); });
window.addEventListener('keyup', (e) => { if(e.code === 'Space') isHolding = false; });
function update() {
if (!gameStarted || gameOver || win) return;
let slowMoActive = isHolding && energy > 0;
energy = slowMoActive ? Math.max(0, energy - drainRate) : Math.min(100, energy +
rechargeRate);
energyBar.style.width = energy + "%";
energyBar.style.background = energy < 25 ? "#ff2d55" : "#00d4ff";
let pScale = slowMoActive ? 0.3 : 1.0;
let oScale = slowMoActive ? 0.05 : 1.0;
time += 0.025 * oScale;
player.x += player.speed * pScale;
obstacles.forEach(obs => {
if (obs.type === "top") {
obs.y = -70 + Math.sin(time + obs.offset) * 120;
} else if (obs.type === "bottom") {
obs.y = canvas.height - obs.h + 70 - Math.sin(time + obs.offset) * 120;
} else {
obs.y = (canvas.height / 2 - obs.h / 2) + Math.sin(time + obs.offset) * 130;
}
if (player.x + player.radius > obs.x && player.x - player.radius < obs.x + obs.w &&
player.y + player.radius > obs.y && player.y - player.radius < obs.y + obs.h) {
gameOver = true; gameStarted = false; instruction.innerText = "SYSTEM PURGED";
}
});
if (player.x > 775) {
win = true; gameStarted = false;
setTimeout(nextLevel, 1000);
}
}
function nextLevel() {
level++;
levelDisplay.innerText = "LEVEL " + (level < 10 ? "0" + level : level);
resetGame();
createLevel(level);
}
function resetGame() {
player.x = 50; time = 0; energy = 100; win = false; gameOver = false; gameStarted = false;
createLevel(level);

}
function draw() {
let slowMoActive = isHolding && energy > 0;
const isBoss = (level % 5 === 0);
// Dynamic Background logic
let bg = "#000";
if (slowMoActive) bg = "#0a0015";
// RED FLICKER WARNING: If boss is about to close (Sine wave peak)
if (isBoss && gameStarted && !slowMoActive) {
let warning = Math.sin(time);
if (warning > 0.8) bg = "#200"; // Red tint warning
}
ctx.fillStyle = bg;
ctx.fillRect(0, 0, canvas.width, canvas.height);
// Goal
ctx.fillStyle = "#00ff66"; ctx.globalAlpha = 0.15;
ctx.fillRect(770, 0, 30, canvas.height); ctx.globalAlpha = 1.0;
// Obstacles
obstacles.forEach(obs => {
ctx.fillStyle = isBoss ? "#ff9900" : "#ff2d55";
ctx.shadowBlur = 15; ctx.shadowColor = ctx.fillStyle;
ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
});
// Player
ctx.fillStyle = player.color; ctx.shadowBlur = slowMoActive ? 30 : 15;
ctx.shadowColor = player.color;
ctx.beginPath(); ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2); ctx.fill();
ctx.shadowBlur = 0;
// Text Overlay
ctx.textAlign = "center"; ctx.fillStyle = "white";
ctx.font = "italic 900 24px 'Orbitron'";
if (!gameStarted && !gameOver && !win) {
ctx.fillText("INITIATE SPRINT", canvas.width/2, canvas.height/2);
}
if (gameOver) {
ctx.fillStyle = "#ff2d55";
ctx.fillText("CRITICAL FAILURE", canvas.width/2, canvas.height/2);
}
if (win) {
ctx.fillStyle = "#00ff66";
ctx.fillText("SYNCHRONIZED", canvas.width/2, canvas.height/2);
}
}

function loop() { update(); draw(); requestAnimationFrame(loop); }
loop();