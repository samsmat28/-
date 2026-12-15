const canvas = document.querySelector("#isometric");
const ctx = canvas.getContext("2d");
const MAP_W = 96;
const MAP_H = 64;
const CELL_W = 16;
const CELL_H = 8;
const terrain = [];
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
function getTerrain(x, y) {
if (islandMask(x, y) > 1) return "water";
const riverX = 31 + Math.sin(y * 0.13) * 8 + Math.sin(y * 0.047) * 5;
if (Math.abs(x - riverX) < 1.35) return "river";
const snowZone =
((x - 49) / 18) ** 2 +
((y - 9) / 9) ** 2 +
noise(x, y, 0.14) * 0.18;
if (snowZone < 1) return "snow";
const desertZone =
((x - 78) / 17) ** 2 +
((y - 31) / 20) ** 2 +
noise(x + 11, y, 0.13) * 0.2;
if (desertZone < 1) return "desert";
const mountainOne =
((x - 53) / 7) ** 2 +
((y - 20) / 6) ** 2 +
noise(x, y + 5, 0.2) * 0.2;
const mountainTwo =
((x - 68) / 5) ** 2 +
((y - 51) / 5) ** 2 +
noise(x - 9, y, 0.22) * 0.2;
if (mountainOne < 1 || mountainTwo < 1) return "mountain";
const forestOne =
((x - 21) / 22) ** 2 +
((y - 21) / 20) ** 2 +
noise(x, y, 0.12) * 0.27;
const forestTwo =
((x - 32) / 15) ** 2 +
((y - 47) / 14) ** 2 +
noise(x + 17, y - 9, 0.14) * 0.25;
const forestThree =
((x - 67) / 13) ** 2 +
((y - 22) / 14) ** 2 +
noise(x - 12, y + 8, 0.15) * 0.25;
if (forestOne < 1 || forestTwo < 1 || forestThree < 1) {
return "forest";
}
return "field";
}
for (let y = 0; y < MAP_H; y++) {
const row = [];
for (let x = 0; x < MAP_W; x++) {
row.push(getTerrain(x, y));
}
terrain.push(row);
}
const palette = {
field: ["#718447", "#788a4a", "#687b42", "#82914c"],
forest: ["#385b36", "#41643a", "#496e3f", "#345333"],
snow: ["#c4c6b8", "#d4d3c8", "#b8c5c2", "#e0ded1"],
desert: ["#b89a5e", "#c5a867", "#ad8d52", "#d0b274"],
mountain: ["#555850", "#686a61", "#77786b", "#494c47"],
river: ["#347888", "#3b8590", "#438c96"],
water: ["#164b6a", "#1a5573", "#205d79"]
};
function iso(x, y) {
return {
x: canvas.width / 2 + (x - y) * CELL_W / 2,
y: 58 + (x + y) * CELL_H / 2
};
}
function colorFor(type, x, y) {
const values = palette[type];
const index = Math.abs((x * 37 + y * 71 + x * y * 3) % values.length);
return values[index];
}
function drawDiamond(point, color, w, h) {
ctx.fillStyle = color;
ctx.beginPath();
ctx.moveTo(point.x, point.y);
ctx.lineTo(point.x + w / 2, point.y + h / 2);
ctx.lineTo(point.x, point.y + h);
ctx.lineTo(point.x - w / 2, point.y + h / 2);
ctx.closePath();
ctx.fill();
}
function drawOcean() {
ctx.fillStyle = "#123e5b";
ctx.fillRect(0, 0, canvas.width, canvas.height);
for (let i = 0; i < 1300; i++) {
const x = random() * canvas.width;
const y = random() * canvas.height;
ctx.fillStyle = random() > 0.5
? "rgba(95, 160, 174, 0.22)"
: "rgba(7, 37, 59, 0.28)";
ctx.fillRect(x, y, 2 + random() * 5, 1 + random() * 2);
}
}
function drawGround() {
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
const type = terrain[y][x];
if (type === "water") continue;
  const p = iso(x, y);

  // Низкая боковая кромка острова создаёт лёгкий объём у берега.
  const nearWater =
    terrain[y - 1]?.[x] === "water" ||
    terrain[y + 1]?.[x] === "water" ||
    terrain[y]?.[x - 1] === "water" ||
    terrain[y]?.[x + 1] === "water";

  if (nearWater) {
    ctx.fillStyle = "#594d39";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + CELL_H);
    ctx.lineTo(p.x + CELL_W / 2, p.y + CELL_H * 1.45);
    ctx.lineTo(p.x, p.y + CELL_H * 1.9);
    ctx.lineTo(p.x - CELL_W / 2, p.y + CELL_H * 1.45);
    ctx.closePath();
    ctx.fill();
  }

  drawDiamond(p, colorFor(type, x, y), CELL_W, CELL_H);

  // Неровный светлый берег.
  if (nearWater) {
    ctx.fillStyle = "rgba(222, 207, 159, 0.48)";
    ctx.fillRect(p.x - 2, p.y + 3, 4, 1);
  }

  // Земляные детали, очень редкие, чтобы текстура не превращалась в шум.
  if (type === "field" && (x * 11 + y * 7) % 17 === 0) {
    ctx.fillStyle = "rgba(183, 166, 102, 0.55)";
    ctx.fillRect(p.x - 2, p.y + 4, 2, 1);
  }

  if (type === "desert" && (x * 5 + y * 9) % 13 === 0) {
    ctx.fillStyle = "rgba(111, 77, 42, 0.38)";
    ctx.fillRect(p.x - 3, p.y + 4, 4, 1);
  }

  if (type === "snow" && (x + y) % 9 === 0) {
    ctx.fillStyle = "rgba(255, 255, 245, 0.55)";
    ctx.fillRect(p.x - 2, p.y + 2, 3, 1);
  }
}

}
}
function drawRiverHighlights() {
for (let y = 1; y < MAP_H - 1; y++) {
for (let x = 1; x < MAP_W - 1; x++) {
if (terrain[y][x] !== "river") continue;
const p = iso(x, y);
if ((x + y) % 3 === 0) {
ctx.fillStyle = "rgba(178, 224, 219, 0.42)";
ctx.fillRect(p.x - 2, p.y + 3, 4, 1);
}
}
}
}
function drawTree(x, y, size) {
const p = iso(x, y);
ctx.fillStyle = "rgba(15, 25, 16, 0.34)";
ctx.beginPath();
ctx.ellipse(p.x + 5, p.y + 5, size * 0.34, 5, -0.15, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#59402b";
ctx.fillRect(p.x - 2, p.y - size * 0.2, 5, size * 0.42);
ctx.fillStyle = "#795333";
ctx.fillRect(p.x - 1, p.y - size * 0.18, 2, size * 0.36);
const tiers = [
{ dx: -10, dy: 17, w: 20, h: 12, color: "#243f2b" },
{ dx: -9, dy: 8, w: 18, h: 13, color: "#2d4d30" },
{ dx: -7, dy: 0, w: 15, h: 12, color: "#385b35" },
{ dx: -5, dy: -7, w: 11, h: 10, color: "#496c3b" },
{ dx: -3, dy: -13, w: 7, h: 8, color: "#587744" }
];
for (const tier of tiers) {
ctx.fillStyle = tier.color;
ctx.fillRect(
p.x + tier.dx * size / 38,
p.y - size + tier.dy,
tier.w * size / 38,
tier.h
);
}
ctx.fillStyle = "rgba(162, 175, 91, 0.58)";
ctx.fillRect(p.x - size * 0.12, p.y - size + 8, size * 0.12, 3);
ctx.fillRect(p.x + size * 0.04, p.y - size + 21, size * 0.1, 3);
}
function drawMountain(x, y, size) {
const p = iso(x, y);
ctx.fillStyle = "rgba(15, 22, 20, 0.42)";
ctx.beginPath();
ctx.ellipse(p.x + 6, p.y + 5, size * 0.43, 6, -0.15, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#454943";
ctx.beginPath();
ctx.moveTo(p.x - size * 0.42, p.y + 4);
ctx.lineTo(p.x - size * 0.26, p.y - size * 0.42);
ctx.lineTo(p.x - size * 0.03, p.y - size);
ctx.lineTo(p.x + size * 0.12, p.y - size * 0.44);
ctx.lineTo(p.x + size * 0.4, p.y - size * 0.68);
ctx.lineTo(p.x + size * 0.48, p.y + 4);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#85877c";
ctx.beginPath();
ctx.moveTo(p.x - size * 0.42, p.y + 4);
ctx.lineTo(p.x - size * 0.26, p.y - size * 0.42);
ctx.lineTo(p.x - size * 0.03, p.y - size);
ctx.lineTo(p.x + size * 0.1, p.y - size * 0.46);
ctx.lineTo(p.x - size * 0.05, p.y - size * 0.19);
ctx.lineTo(p.x - size * 0.2, p.y - size * 0.35);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#343934";
ctx.beginPath();
ctx.moveTo(p.x + size * 0.1, p.y - size * 0.46);
ctx.lineTo(p.x - size * 0.03, p.y - size);
ctx.lineTo(p.x + size * 0.4, p.y - size * 0.68);
ctx.lineTo(p.x + size * 0.48, p.y + 4);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#c8c6b7";
ctx.beginPath();
ctx.moveTo(p.x - size * 0.03, p.y - size);
ctx.lineTo(p.x + size * 0.1, p.y - size * 0.46);
ctx.lineTo(p.x - size * 0.01, p.y - size * 0.3);
ctx.lineTo(p.x - size * 0.17, p.y - size * 0.54);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#6c6d63";
ctx.fillRect(p.x + size * 0.17, p.y - size * 0.42, 3, size * 0.29);
}
function drawCave(x, y) {
const p = iso(x, y);
ctx.fillStyle = "#aaa89a";
ctx.fillRect(p.x - 8, p.y - 12, 16, 14);
ctx.fillRect(p.x - 6, p.y - 16, 12, 5);
ctx.fillStyle = "#121513";
ctx.fillRect(p.x - 5, p.y - 9, 10, 11);
ctx.fillRect(p.x - 3, p.y - 13, 6, 5);
}
function drawPlayer(x, y) {
const p = iso(x, y);
ctx.fillStyle = "rgba(10, 18, 13, 0.45)";
ctx.beginPath();
ctx.ellipse(p.x + 3, p.y + 4, 7, 3, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#29343a";
ctx.fillRect(p.x - 4, p.y - 5, 8, 11);
ctx.fillStyle = "#d4ad83";
ctx.fillRect(p.x - 3, p.y - 13, 6, 8);
}
function drawScene() {
drawOcean();
drawGround();
drawRiverHighlights();
const objects = [];
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
if (terrain[y][x] === "forest" && random() < 0.14) {
objects.push({
x: x,
y: y,
kind: "tree",
size: 28 + random() * 15
});
}
  if (terrain[y][x] === "mountain" && random() < 0.2) {
    objects.push({
      x: x,
      y: y,
      kind: "mountain",
      size: 28 + random() * 13
    });
  }
}

}
objects.push({ x: 52, y: 23, kind: "cave" });
objects.sort(function(a, b) {
return a.x + a.y - b.x - b.y;
});
for (const object of objects) {
if (object.kind === "tree") drawTree(object.x, object.y, object.size);
if (object.kind === "mountain") drawMountain(object.x, object.y, object.size);
if (object.kind === "cave") drawCave(object.x, object.y);
}
drawPlayer(57, 39);
ctx.strokeStyle = "rgba(220, 225, 205, 0.3)";
ctx.lineWidth = 2;
ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
}
drawScene();
