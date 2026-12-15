const canvas = document.querySelector("#isometric");
const ctx = canvas.getContext("2d");
const MAP_W = 96;
const MAP_H = 64;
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
function colorFor(type, x, y) {
const colors = palette[type];
const index = Math.abs((x * 37 + y * 71 + x * y * 3) % colors.length);
return colors[index];
}
function smoothstep(value) {
const t = Math.max(0, Math.min(1, value));
return t * t * (3 - 2 * t);
}
function drawOcean() {
const ocean = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
ocean.addColorStop(0, "#17445e");
ocean.addColorStop(0.55, "#1c5870");
ocean.addColorStop(1, "#123b57");
ctx.fillStyle = ocean;
ctx.fillRect(0, 0, canvas.width, canvas.height);
for (let i = 0; i < 1100; i++) {
const x = random() * canvas.width;
const y = random() * canvas.height;
ctx.fillStyle = random() > 0.5
? "rgba(120, 174, 178, 0.12)"
: "rgba(5, 30, 48, 0.13)";
ctx.fillRect(x, y, 2 + random() * 5, 1 + random() * 2);
}
}
function screenPoint(x, y) {
return {
x: 54 + (x / MAP_W) * (canvas.width - 108),
y: 38 + (y / MAP_H) * (canvas.height - 92)
};
}
function drawSurface() {
const cellW = (canvas.width - 108) / MAP_W;
const cellH = (canvas.height - 92) / MAP_H;
// Мягкая тень под островом, без ромбических краёв.
ctx.save();
ctx.shadowColor = "rgba(4, 22, 30, 0.65)";
ctx.shadowBlur = 20;
ctx.shadowOffsetY = 9;
ctx.fillStyle = "#344d37";
ctx.beginPath();
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
if (terrain[y][x] === "water") continue;
const p = screenPoint(x, y);
ctx.rect(p.x, p.y, cellW + 1, cellH + 1);
}
}
ctx.fill();
ctx.restore();
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
const type = terrain[y][x];
if (type === "water") continue;
  const p = screenPoint(x, y);
  const base = colorFor(type, x, y);

  ctx.fillStyle = base;
  ctx.fillRect(p.x, p.y, cellW + 1, cellH + 1);

  // Мягкие переходы: полупрозрачные текстурные пятна между биомами.
  const nearby = [
    terrain[y - 1] && terrain[y - 1][x],
    terrain[y + 1] && terrain[y + 1][x],
    terrain[y] && terrain[y][x - 1],
    terrain[y] && terrain[y][x + 1]
  ];

  for (let i = 0; i < nearby.length; i++) {
    const neighbor = nearby[i];
    if (!neighbor || neighbor === "water" || neighbor === type) continue;

    const blend = smoothstep(0.22 + noise(x + i * 7, y - i * 5, 0.2) * 0.35);
    if (blend > 0.42) {
      ctx.fillStyle = colorFor(neighbor, x + 3, y + 5) + "33";
      ctx.fillRect(
        p.x + (i % 2) * cellW * 0.35,
        p.y + Math.floor(i / 2) * cellH * 0.35,
        cellW * 0.65,
        cellH * 0.65
      );
    }
  }

  // Нерегулярная мягкая земляная фактура.
  const texture = noise(x * 2 + 5, y * 2 - 3, 0.42);
  if (type === "field" || type === "forest" || type === "swamp") {
    if (texture > 0.18) {
      ctx.fillStyle = "rgba(177, 174, 101, 0.18)";
      ctx.beginPath();
      ctx.ellipse(
        p.x + cellW * (0.25 + random() * 0.5),
        p.y + cellH * (0.25 + random() * 0.5),
        cellW * (0.18 + random() * 0.2),
        cellH * (0.18 + random() * 0.24),
        random() * 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  if (type === "desert" && texture > -0.15) {
    ctx.fillStyle = "rgba(104, 72, 39, 0.16)";
    ctx.beginPath();
    ctx.ellipse(
      p.x + cellW * 0.5,
      p.y + cellH * 0.5,
      cellW * 0.34,
      cellH * 0.25,
      texture,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if (type === "snow" && texture > 0.05) {
    ctx.fillStyle = "rgba(255, 255, 246, 0.25)";
    ctx.beginPath();
    ctx.ellipse(
      p.x + cellW * 0.45,
      p.y + cellH * 0.45,
      cellW * 0.24,
      cellH * 0.22,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

}
}
function drawRiver() {
const cellW = (canvas.width - 108) / MAP_W;
const cellH = (canvas.height - 92) / MAP_H;
ctx.save();
ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.beginPath();
let started = false;
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
if (terrain[y][x] !== "river") continue;
const p = screenPoint(x, y);
if (!started) {
ctx.moveTo(p.x + cellW / 2, p.y + cellH / 2);
started = true;
} else {
ctx.lineTo(p.x + cellW / 2, p.y + cellH / 2);
}
}
}
ctx.strokeStyle = "#286f82";
ctx.lineWidth = Math.max(8, cellW * 1.35);
ctx.stroke();
ctx.strokeStyle = "rgba(115, 193, 194, 0.65)";
ctx.lineWidth = Math.max(2, cellW * 0.28);
ctx.stroke();
ctx.restore();
}
function drawTree(x, y, size) {
const p = screenPoint(x, y);
const cx = p.x + 5;
const cy = p.y + 8;
ctx.fillStyle = "rgba(18, 30, 18, 0.26)";
ctx.beginPath();
ctx.ellipse(cx + size * 0.22, cy + 6, size * 0.62, size * 0.23, -0.15, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#59402b";
ctx.fillRect(cx - 3, cy - size * 0.36, 7, size * 0.46);
ctx.fillStyle = "#795333";
ctx.fillRect(cx - 1, cy - size * 0.34, 2, size * 0.4);
const canopy = [
{ x: -0.5, y: -1.05, w: 0.72, h: 0.52, c: "#29462e" },
{ x: -0.28, y: -1.35, w: 0.7, h: 0.55, c: "#365936" },
{ x: 0.02, y: -1.18, w: 0.67, h: 0.52, c: "#41663b" },
{ x: -0.14, y: -1.63, w: 0.52, h: 0.48, c: "#4b7040" }
];
for (const layer of canopy) {
ctx.fillStyle = layer.c;
ctx.beginPath();
ctx.ellipse(
cx + layer.x * size,
cy + layer.y * size,
layer.w * size * 0.55,
layer.h * size * 0.55,
-0.25,
0,
Math.PI * 2
);
ctx.fill();
}
ctx.fillStyle = "rgba(164, 181, 91, 0.36)";
ctx.beginPath();
ctx.ellipse(cx - size * 0.12, cy - size * 1.38, size * 0.2, size * 0.12, -0.35, 0, Math.PI * 2);
ctx.fill();
}
function drawMountain(x, y, size) {
const p = screenPoint(x, y);
const cx = p.x + 7;
const cy = p.y + 8;
ctx.fillStyle = "rgba(15, 21, 20, 0.32)";
ctx.beginPath();
ctx.ellipse(cx + 7, cy + 5, size * 0.68, size * 0.25, -0.15, 0, Math.PI * 2);
ctx.fill();
const peaks = [
{ x: -0.35, h: 0.76, w: 0.52 },
{ x: 0.08, h: 1.04, w: 0.62 },
{ x: 0.48, h: 0.69, w: 0.48 }
];
for (const peak of peaks) {
const px = cx + peak.x * size;
const baseY = cy + 4;
const peakY = cy - peak.h * size;
ctx.fillStyle = "#464a45";
ctx.beginPath();
ctx.moveTo(px - peak.w * size * 0.6, baseY);
ctx.lineTo(px - peak.w * size * 0.27, peakY + size * 0.25);
ctx.lineTo(px, peakY);
ctx.lineTo(px + peak.w * size * 0.6, baseY);
ctx.closePath();
ctx.fill();

ctx.fillStyle = "#88897e";
ctx.beginPath();
ctx.moveTo(px - peak.w * size * 0.6, baseY);
ctx.lineTo(px - peak.w * size * 0.27, peakY + size * 0.25);
ctx.lineTo(px, peakY);
ctx.lineTo(px + size * 0.05, peakY + size * 0.32);
ctx.lineTo(px - size * 0.11, peakY + size * 0.24);
ctx.lineTo(px - size * 0.3, baseY);
ctx.closePath();
ctx.fill();

ctx.fillStyle = "#d4d2c4";
ctx.beginPath();
ctx.moveTo(px, peakY);
ctx.lineTo(px + size * 0.05, peakY + size * 0.32);
ctx.lineTo(px + size * 0.2, peakY + size * 0.42);
ctx.lineTo(px + size * 0.12, peakY + size * 0.12);
ctx.closePath();
ctx.fill();

ctx.fillStyle = "#353a37";
ctx.beginPath();
ctx.moveTo(px + size * 0.05, peakY + size * 0.32);
ctx.lineTo(px + peak.w * size * 0.6, baseY);
ctx.lineTo(px + size * 0.2, peakY + size * 0.42);
ctx.closePath();
ctx.fill();

}
}
function drawCave(x, y) {
const p = screenPoint(x, y);
const cx = p.x + 8;
const cy = p.y + 4;
ctx.fillStyle = "#716f63";
ctx.beginPath();
ctx.ellipse(cx, cy, 10, 7, 0, Math.PI, 0);
ctx.fill();
ctx.fillRect(cx - 10, cy, 20, 9);
ctx.fillStyle = "#111513";
ctx.beginPath();
ctx.ellipse(cx, cy + 4, 5, 7, 0, Math.PI, 0);
ctx.fill();
ctx.fillRect(cx - 5, cy + 4, 10, 5);
}
function drawPlayer(x, y) {
const p = screenPoint(x, y);
const cx = p.x + 6;
const cy = p.y + 7;
ctx.fillStyle = "rgba(15, 24, 15, 0.36)";
ctx.beginPath();
ctx.ellipse(cx + 3, cy + 5, 7, 3, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#29343a";
ctx.fillRect(cx - 3, cy - 3, 7, 10);
ctx.fillStyle = "#d4ad83";
ctx.fillRect(cx - 2, cy - 10, 5, 7);
}
function drawScene() {
drawOcean();
drawSurface();
drawRiver();
const objects = [];
for (let y = 0; y < MAP_H; y++) {
for (let x = 0; x < MAP_W; x++) {
if (terrain[y][x] === "forest" && random() < 0.06) {
objects.push({
x: x,
y: y,
type: "tree",
size: 22 + random() * 13
});
}
  if (terrain[y][x] === "mountain" && random() < 0.055) {
    objects.push({
      x: x,
      y: y,
      type: "mountain",
      size: 22 + random() * 12
    });
  }
}

}
objects.push({ x: 53, y: 23, type: "cave" });
objects.sort(function(a, b) {
return a.x + a.y - b.x - b.y;
});
for (const object of objects) {
if (object.type === "tree") drawTree(object.x, object.y, object.size);
if (object.type === "mountain") drawMountain(object.x, object.y, object.size);
if (object.type === "cave") drawCave(object.x, object.y);
}
drawPlayer(57, 39);
ctx.strokeStyle = "rgba(220, 225, 205, 0.32)";
ctx.lineWidth = 2;
ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
}
drawScene();
