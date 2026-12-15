const canvas = document.querySelector("#isometric");
const ctx = canvas.getContext("2d");
const W = 100;
const H = 70;
const TILE_W = 16;
const TILE_H = 8;
const map = [];
let seed = 49821;
function rand() {
seed = (seed * 16807) % 2147483647;
return (seed - 1) / 2147483646;
}
function noise(x, y, s) {
return (
Math.sin(x * s * 1.17 + 1.3) +
Math.cos(y * s * 0.83 - 0.7) +
Math.sin((x + y) * s * 0.61)
) / 3;
}
function terrainAt(x, y) {
const dx = (x - 49) / 47;
const dy = (y - 35) / 32;
const edge = dx * dx + dy * dy + noise(x, y, 0.08) * 0.08;
if (edge > 1) return "water";
const riverX = 37 + Math.sin(y * 0.14) * 7 + Math.sin(y * 0.055) * 5;
if (Math.abs(x - riverX) < 1.2) return "river";
const snow = ((x - 50) / 19) ** 2 + ((y - 10) / 10) ** 2 + noise(x, y, 0.15) * 0.2;
if (snow < 1) return "snow";
const desert = ((x - 82) / 16) ** 2 + ((y - 35) / 22) ** 2 + noise(x + 9, y, 0.13) * 0.22;
if (desert < 1) return "desert";
const swamp = ((x - 20) / 16) ** 2 + ((y - 55) / 12) ** 2 + noise(x, y - 7, 0.16) * 0.2;
if (swamp < 1) return "swamp";
const mountainA = ((x - 49) / 8) ** 2 + ((y - 26) / 6) ** 2 + noise(x, y, 0.22) * 0.25;
const mountainB = ((x - 68) / 6) ** 2 + ((y - 58) / 5) ** 2 + noise(x + 4, y, 0.24) * 0.24;
if (mountainA < 1 || mountainB < 1) return "mountain";
const forestA = ((x - 20) / 22) ** 2 + ((y - 23) / 20) ** 2 + noise(x, y, 0.12) * 0.32;
const forestB = ((x - 47) / 17) ** 2 + ((y - 47) / 17) ** 2 + noise(x + 21, y - 13, 0.13) * 0.3;
const forestC = ((x - 70) / 13) ** 2 + ((y - 24) / 13) ** 2 + noise(x - 12, y + 17, 0.14) * 0.3;
if (forestA < 1 || forestB < 1 || forestC < 1) return "forest";
return "field";
}
for (let y = 0; y < H; y++) {
const row = [];
for (let x = 0; x < W; x++) row.push(terrainAt(x, y));
map.push(row);
}
function iso(x, y) {
return {
x: canvas.width / 2 + (x - y) * TILE_W / 2,
y: 58 + (x + y) * TILE_H / 2
};
}
function diamond(p, color) {
ctx.fillStyle = color;
ctx.beginPath();
ctx.moveTo(p.x, p.y);
ctx.lineTo(p.x + TILE_W / 2, p.y + TILE_H / 2);
ctx.lineTo(p.x, p.y + TILE_H);
ctx.lineTo(p.x - TILE_W / 2, p.y + TILE_H / 2);
ctx.closePath();
ctx.fill();
}
function drawWater() {
ctx.fillStyle = "#174b68";
ctx.fillRect(0, 0, canvas.width, canvas.height);
for (let i = 0; i < 900; i++) {
const x = rand() * canvas.width;
const y = rand() * canvas.height;
ctx.fillStyle = rand() > 0.5 ? "#28617a" : "#1d536d";
ctx.fillRect(x, y, 2 + rand() * 5, 1 + rand() * 2);
}
}
function tileColor(type, x, y) {
const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
const f = n - Math.floor(n);
if (type === "field") return f > 0.5 ? "#718447" : "#687b42";
if (type === "forest") return f > 0.5 ? "#3f6338" : "#496e3f";
if (type === "snow") return f > 0.5 ? "#d4d2c2" : "#b8c5c2";
if (type === "desert") return f > 0.5 ? "#c5a867" : "#ad8d52";
if (type === "swamp") return f > 0.5 ? "#626d4c" : "#515f46";
if (type === "mountain") return f > 0.5 ? "#77786b" : "#6e7068";
if (type === "river") return f > 0.5 ? "#438c96" : "#347d89";
return "#526d3e";
}
function drawGround() {
for (let y = 0; y < H; y++) {
for (let x = 0; x < W; x++) {
const p = iso(x, y);
const type = map[y][x];
  if (type === "water") continue;
  diamond(p, tileColor(type, x, y));

  if (type === "river") {
    ctx.fillStyle = "rgba(180, 225, 220, 0.16)";
    ctx.fillRect(p.x - 2, p.y + 2, 4, 2);
  }

  if (type === "field" && (x * 7 + y * 11) % 13 === 0) {
    ctx.fillStyle = "#a3a160";
    ctx.fillRect(p.x - 2, p.y + 4, 2, 1);
  }
}

}
}
function drawTree(x, y, size) {
const p = iso(x, y);
const height = size;
const sway = Math.sin(x * 3 + y) * 2;
// Контактная тень
ctx.fillStyle = "rgba(15, 25, 16, 0.35)";
ctx.beginPath();
ctx.ellipse(p.x + 5, p.y + 6, 12, 4, -0.2, 0, Math.PI * 2);
ctx.fill();
// Ствол
ctx.fillStyle = "#55402b";
ctx.fillRect(p.x - 3, p.y - height * 0.2, 6, height * 0.55);
ctx.fillStyle = "#765333";
ctx.fillRect(p.x - 2, p.y - height * 0.18, 2, height * 0.48);
// Пышная крона из нескольких смещённых пиксельных ярусов
const layers = [
{ y: 0, w: 17, h: 12, c: "#243f2b" },
{ y: -8, w: 15, h: 12, c: "#2c4b30" },
{ y: -16, w: 12, h: 11, c: "#385b35" },
{ y: -23, w: 8, h: 9, c: "#496c3b" }
];
for (const layer of layers) {
ctx.fillStyle = layer.c;
ctx.fillRect(
p.x - layer.w / 2 + sway * 0.2,
p.y - height + layer.y,
layer.w,
layer.h
);
}
// Светлые пятна листвы
ctx.fillStyle = "#668047";
ctx.fillRect(p.x - 5 + sway * 0.2, p.y - height + 4, 4, 3);
ctx.fillRect(p.x + 2 + sway * 0.2, p.y - height + 13, 3, 3);
}
function drawMountain(x, y, size) {
const p = iso(x, y);
const h = size;
// Тень у подножия
ctx.fillStyle = "rgba(20, 25, 24, 0.38)";
ctx.beginPath();
ctx.ellipse(p.x + 5, p.y + 5, 17, 6, -0.2, 0, Math.PI * 2);
ctx.fill();
// Основной скальный силуэт
ctx.fillStyle = "#454943";
ctx.beginPath();
ctx.moveTo(p.x - 17, p.y + 2);
ctx.lineTo(p.x - 10, p.y - h * 0.45);
ctx.lineTo(p.x - 3, p.y - h);
ctx.lineTo(p.x + 2, p.y - h * 0.52);
ctx.lineTo(p.x + 13, p.y - h * 0.72);
ctx.lineTo(p.x + 18, p.y + 2);
ctx.closePath();
ctx.fill();
// Освещённая левая грань
ctx.fillStyle = "#85877c";
ctx.beginPath();
ctx.moveTo(p.x - 17, p.y + 2);
ctx.lineTo(p.x - 10, p.y - h * 0.45);
ctx.lineTo(p.x - 3, p.y - h);
ctx.lineTo(p.x + 1, p.y - h * 0.52);
ctx.lineTo(p.x - 2, p.y - h * 0.18);
ctx.closePath();
ctx.fill();
// Тёмная правая грань
ctx.fillStyle = "#343934";
ctx.beginPath();
ctx.moveTo(p.x + 1, p.y - h * 0.52);
ctx.lineTo(p.x - 3, p.y - h);
ctx.lineTo(p.x + 13, p.y - h * 0.72);
ctx.lineTo(p.x + 18, p.y + 2);
ctx.closePath();
ctx.fill();
// Светлые скальные рёбра
ctx.fillStyle = "#b0afa0";
ctx.beginPath();
ctx.moveTo(p.x - 3, p.y - h);
ctx.lineTo(p.x + 1, p.y - h * 0.52);
ctx.lineTo(p.x - 2, p.y - h * 0.28);
ctx.lineTo(p.x - 7, p.y - h * 0.58);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#66695f";
ctx.fillRect(p.x + 5, p.y - h * 0.48, 3, h * 0.38);
ctx.fillRect(p.x - 11, p.y - h * 0.36, 3, h * 0.28);
}
function drawCaveEntrance(x, y) {
const p = iso(x, y);
// Каменная рамка
ctx.fillStyle = "#615f56";
ctx.fillRect(p.x - 10, p.y - 17, 20, 19);
ctx.fillRect(p.x - 7, p.y - 21, 14, 5);
// Тёмный проём
ctx.fillStyle = "#101312";
ctx.fillRect(p.x - 6, p.y - 13, 12, 15);
ctx.fillRect(p.x - 4, p.y - 16, 8, 4);
// Каменная подсветка края
ctx.fillStyle = "#a5a292";
ctx.fillRect(p.x - 10, p.y - 16, 3, 15);
ctx.fillRect(p.x + 7, p.y - 16, 3, 15);
}
function drawIslandCoast() {
// Небольшие светлые пиксельные блики вдоль берега.
for (let y = 1; y < H - 1; y++) {
for (let x = 1; x < W - 1; x++) {
if (map[y][x] !== "water") continue;
  const touchesLand =
    map[y - 1][x] !== "water" ||
    map[y + 1][x] !== "water" ||
    map[y][x - 1] !== "water" ||
    map[y][x + 1] !== "water";

  if (!touchesLand || (x + y) % 3 !== 0) continue;

  const p = iso(x, y);
  ctx.fillStyle = "rgba(193, 221, 197, 0.55)";
  ctx.fillRect(p.x - 2, p.y + 3, 3, 1);
}

}
}
function drawScene() {
drawWater();
drawGround();
drawIslandCoast();
// Декоративные объекты рисуем по порядку глубины.
const objects = [];
for (let y = 0; y < H; y++) {
for (let x = 0; x < W; x++) {
if (map[y][x] === "forest" && rand() < 0.13) {
objects.push({ x: x, y: y, type: "tree", size: 25 + rand() * 15 });
}
  if (map[y][x] === "mountain" && rand() < 0.12) {
    objects.push({ x: x, y: y, type: "mountain", size: 24 + rand() * 18 });
  }
}

}
// Пещера находится у основания небольшого горного участка.
objects.push({ x: 49, y: 29, type: "cave" });
objects.sort(function(a, b) {
return a.x + a.y - (b.x + b.y);
});
for (const object of objects) {
if (object.type === "tree") {
drawTree(object.x, object.y, object.size);
} else if (object.type === "mountain") {
drawMountain(object.x, object.y, object.size);
} else if (object.type === "cave") {
drawCaveEntrance(object.x, object.y);
}
}
// Условный игрок на свободной поляне.
const player = iso(57, 39);
ctx.fillStyle = "rgba(15, 25, 16, 0.4)";
ctx.beginPath();
ctx.ellipse(player.x + 4, player.y + 5, 8, 3, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#29343a";
ctx.fillRect(player.x - 4, player.y - 5, 8, 12);
ctx.fillStyle = "#d4ad83";
ctx.fillRect(player.x - 3, player.y - 13, 6, 8);
// Тонкая рамка всей карты
ctx.strokeStyle = "rgba(220, 225, 205, 0.25)";
ctx.lineWidth = 2;
ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
}
drawScene();
