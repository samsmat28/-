const canvas = document.querySelector("#isometric");
const ctx = canvas.getContext("2d");
const MAP_W = 96;
const MAP_H = 64;
const CELL = 12;
const map = [];
let seed = 39217;
function random() {
seed = (seed * 16807) % 2147483647;
return (seed - 1) / 2147483646;
}
function noise(x, y, scale) {
return (
Math.sin(x * scale * 1.21 + 0.7) +
Math.cos(y * scale * 0.91 - 1.4) +
Math.sin((x + y) * scale * 0.57)
) / 3;
}
function islandMask(x, y) {
const dx = (x - 48) / 45;
const dy = (y - 32) / 29;
return dx * dx + dy * dy + noise(x, y, 0.075) * 0.08;
}
function terrainAt(x, y) {
if (islandMask(x, y) > 1) return "water";
const riverX = 31 + Math.sin(y * 0.13) * 8 + Math.sin(y * 0.047) * 5;
if (Math.abs(x - riverX) < 1.35) return "river";
const snow =
((x - 49) / 18) ** 2 +
((y - 9) / 9) ** 2 +
noise(x, y, 0.14) * 0.18;
if (snow < 1) return "snow";
const desert =
((x - 78) / 17) ** 2 +
((y - 31) / 20) ** 2 +
noise(x + 11, y, 0.13) * 0.2;
if (desert < 1) return "desert";
const swamp =
((x - 20) / 16) ** 2 +
((y - 53) / 11) ** 2 +
noise(x, y - 7, 0.16) * 0.2;
if (swamp < 1) return "swamp";
const mountainA =
((x - 54) / 7) ** 2 +
((y - 20) / 5) ** 2 +
noise(x, y + 5, 0.2) * 0.18;
const mountainB =
((x - 68) / 5) ** 2 +
((y - 51) / 4) ** 2 +
noise(x - 9, y, 0.22) * 0.18;
if (mountainA < 1 || mountainB < 1) return "mountain";
const forestA =
((x - 21) / 22) ** 2 +
((y - 21) / 20) ** 2 +
noise(x, y, 0.12) * 0.27;
const forestB =
((x - 32) / 15) ** 2 +
((y - 46) / 14) ** 2 +
noise(x + 17, y - 9, 0.14) * 0.25;
const forestC =
((x - 67) / 13) ** 2 +
((y - 22) / 14) ** 2 +
noise(x - 12, y + 8, 0.15) * 0.25;
if (forestA < 1 || forestB < 1 || forestC < 1) return "forest";
return "field";
}
for (let y = 0; y < MAP_H; y++) {
const row = [];
for (let x = 0; x < MAP_W; x++) row.push(terrainAt(x, y));
map.push(row);
}
const colors = {
field: ["#708348", "#798c4a", "#687b42", "#82914c"],
forest: ["#385b36", "#41643a", "#496e3f", "#345333"],
snow: ["#c4c6b8", "#d4d3c8", "#b8c5c2", "#e0ded1"],
desert: ["#b89a5e", "#c5a867", "#ad8d52", "#d0b274"],
mountain: ["#555850", "#686a61", "#77786b", "#494c47"],
river: ["#347888", "#3b8590", "#438c96"],
water: ["#164b6a", "#1a5573", "#205d79"],
swamp: ["#59664a", "#626d4c", "#515f46"]
};
function hash(x, y) {
const value = Math.sin(x * 127.1 + y * 311.7 + 17.3) * 43758.5453;
return value - Math.floor(value);
}
function colorAt(type, x, y) {
const palette = colors[type];
return palette[Math.floor(hash(x, y) * palette.length)];
}
function drawWater() {
const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
gradient.addColorStop(0, "#123c59");
gradient.addColorStop(0.5, "#1a5672");
gradient.addColorStop(1, "#103750");
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, canvas.width, canvas.height);
for (let i = 0; i < 900; i++) {
const x = random() * canvas.width;
const y = random() * canvas.height;
ctx.fillStyle = i % 2 ? "rgba(120,180,185,.18)" : "rgba(5,30,48,.2)";
ctx.fillRect(x, y, 2 + random() * 5, 1 + random() * 2);
}
}
function drawLand() {
const offsetX = Math.floor((canvas.width - MAP_W * CELL) / 2);
const offsetY = Math.floor((canvas.height - MAP_H * CELL) / 2);
// Тень под островом, ограниченная естественной береговой линией.
ctx.fillStyle = "rgba(5, 22, 30, 0.55)";
for (let y = 1; y < MAP_H - 1; y++) {
for (let x = 1; x < MAP_W - 1; x++) {
if (map[y][x] === "water") continue;
const edge = map[y - 1][x] === "water" ||
map[y + 1][x] === "water" ||
map[y][x - 1] === "water" ||
map[y][x + 1] === "water";
if (edge) {
ctx.fillRect(offsetX + x * CELL, offsetY + y * CELL + 4, CELL, 4);
}
}
}
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
const type = map[y][x];
if (type === "water") continue;
  const px = offsetX + x * CELL;
  const py = offsetY + y * CELL;
  const variation = hash(x, y);

  ctx.fillStyle = colorAt(type, x, y);
  ctx.fillRect(px, py, CELL + 1, CELL + 1);

  // Мягкие большие цветовые пятна создают рисованную поверхность.
  if (type === "field" || type === "forest" || type === "swamp") {
    if (variation > 0.64) {
      ctx.fillStyle = "rgba(173, 174, 101, 0.14)";
      ctx.fillRect(px + 2, py + 2, CELL - 3, CELL - 3);
    } else if (variation < 0.2) {
      ctx.fillStyle = "rgba(25, 43, 26, 0.13)";
      ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
    }
  }

  if (type === "desert" && variation > 0.42) {
    ctx.fillStyle = "rgba(102, 69, 34, 0.2)";
    ctx.fillRect(px + 2, py + 6, 6, 2);
    ctx.fillRect(px + 7, py + 3, 3, 2);
  }

  if (type === "snow" && variation > 0.55) {
    ctx.fillStyle = "rgba(255, 255, 245, 0.3)";
    ctx.fillRect(px + 2, py + 2, 4, 3);
  }

  // Береговая пена и песчаная кромка.
  const coast = map[y - 1]?.[x] === "water" ||
    map[y + 1]?.[x] === "water" ||
    map[y]?.[x - 1] === "water" ||
    map[y]?.[x + 1] === "water";

  if (coast && variation > 0.32) {
    ctx.fillStyle = "rgba(215, 205, 157, 0.62)";
    ctx.fillRect(px + 1, py + 1, CELL - 2, 2);
  }
}

}
return { offsetX: offsetX, offsetY: offsetY };
}
function drawRiver(offsetX, offsetY) {
ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.beginPath();
let started = false;
for (let y = 0; y < MAP_H; y++) {
const riverX = 31 + Math.sin(y * 0.13) * 8 + Math.sin(y * 0.047) * 5;
const px = offsetX + riverX * CELL + CELL / 2;
const py = offsetY + y * CELL + CELL / 2;
if (!started) {
  ctx.moveTo(px, py);
  started = true;
} else {
  ctx.lineTo(px, py);
}

}
ctx.strokeStyle = "#225f76";
ctx.lineWidth = CELL * 2.5;
ctx.stroke();
ctx.strokeStyle = "#408c98";
ctx.lineWidth = CELL * 1.8;
ctx.stroke();
ctx.strokeStyle = "rgba(160, 215, 211, 0.5)";
ctx.lineWidth = 2;
ctx.stroke();
}
function drawForest() {
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
if (map[y][x] !== "forest" || hash(x + 4, y + 8) > 0.1) continue;
  const px = Math.floor((canvas.width - MAP_W * CELL) / 2) + x * CELL + CELL / 2;
  const py = Math.floor((canvas.height - MAP_H * CELL) / 2) + y * CELL + CELL / 2;
  const size = 8 + hash(x + 12, y + 21) * 9;

  ctx.fillStyle = "rgba(16, 29, 17, 0.28)";
  ctx.beginPath();
  ctx.ellipse(px + size * 0.35, py + size * 0.45, size * 0.9, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4f3725";
  ctx.fillRect(px - 1, py - 1, 3, size * 0.55);

  ctx.fillStyle = "#233e2a";
  ctx.beginPath();
  ctx.arc(px, py - size * 0.25, size * 0.72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#355b35";
  ctx.beginPath();
  ctx.arc(px - size * 0.16, py - size * 0.34, size * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(139, 158, 75, 0.45)";
  ctx.beginPath();
  ctx.arc(px - size * 0.25, py - size * 0.55, size * 0.21, 0, Math.PI * 2);
  ctx.fill();
}

}
}
function drawMountains() {
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
if (map[y][x] !== "mountain" || hash(x + 29, y + 17) > 0.23) continue;
  const offsetX = Math.floor((canvas.width - MAP_W * CELL) / 2);
  const offsetY = Math.floor((canvas.height - MAP_H * CELL) / 2);
  const px = offsetX + x * CELL + CELL / 2;
  const py = offsetY + y * CELL + CELL / 2;
  const size = 10 + hash(x + 4, y + 2) * 11;

  ctx.fillStyle = "rgba(20, 24, 23, 0.34)";
  ctx.beginPath();
  ctx.ellipse(px + 4, py + 5, size * 0.9, size * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#373d3b";
  ctx.beginPath();
  ctx.moveTo(px - size, py + 4);
  ctx.lineTo(px - size * 0.36, py - size * 0.42);
  ctx.lineTo(px, py - size);
  ctx.lineTo(px + size * 0.78, py + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#85877c";
  ctx.beginPath();
  ctx.moveTo(px - size, py + 4);
  ctx.lineTo(px - size * 0.36, py - size * 0.42);
  ctx.lineTo(px, py - size);
  ctx.lineTo(px + 2, py - size * 0.2);
  ctx.lineTo(px - size * 0.25, py + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#d1d0c3";
  ctx.beginPath();
  ctx.moveTo(px, py - size);
  ctx.lineTo(px + 2, py - size * 0.2);
  ctx.lineTo(px + size * 0.24, py - size * 0.02);
  ctx.lineTo(px + size * 0.14, py - size * 0.52);
  ctx.closePath();
  ctx.fill();
}

}
}
function drawScene() {
drawWater();
const offsets = drawLand();
drawRiver(offsets.offsetX, offsets.offsetY);
drawForest();
drawMountains();
// Небольшой вход в пещеру у северного горного участка.
const caveX = offsets.offsetX + 54 * CELL;
const caveY = offsets.offsetY + 22 * CELL;
ctx.fillStyle = "#aaa89a";
ctx.fillRect(caveX - 7, caveY - 5, 14, 11);
ctx.fillStyle = "#141715";
ctx.fillRect(caveX - 4, caveY - 2, 8, 8);
// Игрок стоит на открытой поляне.
const playerX = offsets.offsetX + 57 * CELL;
const playerY = offsets.offsetY + 39 * CELL;
ctx.fillStyle = "rgba(10, 18, 13, 0.4)";
ctx.beginPath();
ctx.ellipse(playerX + 3, playerY + 4, 7, 3, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#29343a";
ctx.fillRect(playerX - 3, playerY - 5, 7, 10);
ctx.fillStyle = "#d4ad83";
ctx.fillRect(playerX - 2, playerY - 12, 5, 7);
ctx.strokeStyle = "rgba(220, 225, 205, 0.28)";
ctx.lineWidth = 2;
ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
}
drawScene();
