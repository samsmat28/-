export function createWorld() {
let seed = 84721;
function random() {
seed = (seed * 16807) % 2147483647;
return (seed - 1) / 2147483646;
}
function noise(x, y, scale) {
return (
Math.sin(x * scale * 1.17 + 1.3) +
Math.cos(y * scale * 0.83 - 0.7) +
Math.sin((x + y) * scale * 0.61)
) / 3;
}
const width = 100;
const height = 70;
const tiles = [];
const colors = {
water: ["#286d80", "#2e7585", "#347d89"],
river: ["#438c96", "#4b98a0", "#3b7d8b"],
forest: ["#42633b", "#496e3f", "#3d5c38", "#517746"],
field: ["#718447", "#7b8d4b", "#687b42"],
mountain: ["#77786b", "#858477", "#6e7068"],
snow: ["#c5c6b6", "#d4d2c2", "#b8c5c2"],
desert: ["#b89a5e", "#c5a867", "#ad8d52"],
swamp: ["#59664a", "#626d4c", "#515f46"]
};
function islandValue(x, y) {
const dx = (x - 49) / 47;
const dy = (y - 35) / 31;
return dx * dx + dy * dy + noise(x, y, 0.08) * 0.07;
}
function terrainAt(x, y) {
if (islandValue(x, y) > 1) return "water";
const riverCenter =
  37 + Math.sin(y * 0.14) * 7 + Math.sin(y * 0.055) * 5;
const riverWidth = 1.15 + (Math.sin(y * 0.21) + 1) * 0.35;

if (Math.abs(x - riverCenter) < riverWidth) return "river";

const snowField =
  Math.pow((x - 51) / 19, 2) +
  Math.pow((y - 10) / 10, 2) +
  noise(x + 7, y, 0.16) * 0.22;

if (snowField < 1) return "snow";

const desertField =
  Math.pow((x - 82) / 17, 2) +
  Math.pow((y - 34) / 23, 2) +
  noise(x, y + 9, 0.14) * 0.24;

if (desertField < 1) return "desert";

const swampField =
  Math.pow((x - 20) / 16, 2) +
  Math.pow((y - 55) / 12, 2) +
  noise(x - 9, y, 0.15) * 0.22;

if (swampField < 1) return "swamp";

// Несколько маленьких горных групп, не сплошной хребет.
const mountainOne =
  Math.pow((x - 49) / 8, 2) +
  Math.pow((y - 25) / 6, 2) +
  noise(x + 11, y, 0.23) * 0.3;

const mountainTwo =
  Math.pow((x - 66) / 6, 2) +
  Math.pow((y - 57) / 5, 2) +
  noise(x, y + 14, 0.25) * 0.28;

if (mountainOne < 1 || mountainTwo < 1) return "mountain";

// Лесные массивы естественной формы среди открытых лугов.
const forestA =
  Math.pow((x - 20) / 21, 2) +
  Math.pow((y - 23) / 20, 2) +
  noise(x, y, 0.12) * 0.34;

const forestB =
  Math.pow((x - 46) / 16, 2) +
  Math.pow((y - 46) / 17, 2) +
  noise(x + 20, y - 10, 0.14) * 0.32;

const forestC =
  Math.pow((x - 70) / 13, 2) +
  Math.pow((y - 24) / 13, 2) +
  noise(x - 12, y + 17, 0.15) * 0.3;

if (forestA < 1 || forestB < 1 || forestC < 1) return "forest";

return "field";

}
for (let y = 0; y < height; y++) {
const row = [];
for (let x = 0; x < width; x++) {
  row.push(terrainAt(x, y));
}

tiles.push(row);

}
const trees = [];
const rocks = [];
for (let y = 2; y < height - 2; y++) {
for (let x = 2; x < width - 2; x++) {
if (tiles[y][x] === "forest" && random() < 0.2) {
trees.push({ x: x, y: y });
}
  if (tiles[y][x] === "mountain" && random() < 0.16) {
    rocks.push({ x: x, y: y });
  }
}

}
// Убираем деревья и камни с поляны, оставленной для будущего лагеря.
const clearing = { x: 57, y: 39, radius: 5 };
for (let y = clearing.y - clearing.radius; y <= clearing.y + clearing.radius; y++) {
for (let x = clearing.x - clearing.radius; x <= clearing.x + clearing.radius; x++) {
const dx = x - clearing.x;
const dy = y - clearing.y;
  if (dx * dx + dy * dy <= clearing.radius * clearing.radius && tiles[y]) {
    if (tiles[y][x] !== "water" && tiles[y][x] !== "river") {
      tiles[y][x] = "field";
    }
  }
}

}
const landmarks = [
{ x: 49, y: 25, icon: "cave", name: "Вход в пещеру", type: "cave" },
{ x: 70, y: 37, icon: "ruin", name: "Старые руины", type: "ruin" },
{ x: 25, y: 51, icon: "ruin", name: "Заброшенные руины", type: "ruin" },
{ x: 84, y: 39, icon: "oasis", name: "Оазис", type: "oasis" }
];
return {
width: width,
height: height,
tiles: tiles,
colors: colors,
trees: trees,
rocks: rocks,
landmarks: landmarks
};
}
export function drawWorld(ctx, canvas, world, player, fullMap) {
const tileSize = 24;
const viewCols = canvas.width / tileSize;
const viewRows = canvas.height / tileSize;
let scale = tileSize;
let startX;
let startY;
let columns;
let rows;
if (fullMap) {
scale = Math.min(canvas.width / world.width, canvas.height / world.height);
columns = Math.ceil(canvas.width / scale);
rows = Math.ceil(canvas.height / scale);
startX = (world.width - columns) / 2;
startY = (world.height - rows) / 2;
} else {
columns = viewCols;
rows = viewRows;
startX = Math.max(
0,
Math.min(world.width - viewCols, player.x - viewCols / 2)
);
startY = Math.max(
0,
Math.min(world.height - viewRows, player.y - viewRows / 2)
);
}
ctx.clearRect(0, 0, canvas.width, canvas.height);
for (let sy = 0; sy < rows; sy++) {
for (let sx = 0; sx < columns; sx++) {
const mx = Math.floor(startX + sx);
const my = Math.floor(startY + sy);
const row = world.tiles[my];
const terrain = row ? row[mx] : "water";
const palette = world.colors[terrain] || world.colors.water;
const shade = Math.abs(mx * 17 + my * 31) % palette.length;
const px = sx * scale;
const py = sy * scale;
  ctx.fillStyle = palette[shade];
  ctx.fillRect(px, py, scale, scale);

  // Мягкие вариации цвета помогают убрать ощущение ровной шахматной сетки.
  const grain = Math.sin(mx * 1.7 + my * 2.3) * Math.cos(my * 1.1);
  if (grain > 0.55) {
    ctx.fillStyle = "rgba(235, 220, 160, 0.045)";
    ctx.fillRect(px, py, scale, scale);
  } else if (grain < -0.55) {
    ctx.fillStyle = "rgba(20, 30, 20, 0.055)";
    ctx.fillRect(px, py, scale, scale);
  }

  ctx.strokeStyle = "rgba(20, 30, 25, 0.10)";
  ctx.lineWidth = Math.max(0.5, scale / 30);
  ctx.strokeRect(px, py, scale, scale);

  // Мелкая естественная фактура травы.
  if (
    (terrain === "field" || terrain === "forest" || terrain === "swamp") &&
    (mx * 7 + my * 11) % 7 === 0
  ) {
    ctx.fillStyle = terrain === "swamp" ? "#788054" : "#a0a15b";
    ctx.fillRect(
      px + scale * 0.28,
      py + scale * 0.62,
      Math.max(1, scale * 0.12),
      Math.max(1, scale * 0.07)
    );
  }

  if (terrain === "snow" && (mx + my) % 8 === 0) {
    ctx.fillStyle = "#ece9da";
    ctx.fillRect(
      px + scale * 0.3,
      py + scale * 0.3,
      Math.max(1, scale * 0.15),
      Math.max(1, scale * 0.15)
    );
  }

  if (terrain === "desert" && (mx + my) % 7 === 0) {
    ctx.fillStyle = "rgba(105, 74, 39, 0.28)";
    ctx.fillRect(
      px + scale * 0.2,
      py + scale * 0.65,
      Math.max(1, scale * 0.24),
      Math.max(1, scale * 0.08)
    );
  }
}

}
function screenPosition(x, y) {
const sx = Math.floor(x - startX);
const sy = Math.floor(y - startY);
if (sx < 0 || sy < 0 || sx >= columns || sy >= rows) {
  return null;
}

return {
  x: sx * scale,
  y: sy * scale,
  unit: scale / 24
};

}
// Небольшие многослойные скалы, а не сплошная серая область.
for (const rock of world.rocks) {
const pos = screenPosition(rock.x, rock.y);
if (!pos) continue;
const u = pos.unit;

ctx.fillStyle = "#4d5049";
ctx.fillRect(pos.x + 5 * u, pos.y + 13 * u, 14 * u, 7 * u);

ctx.fillStyle = "#77796f";
ctx.fillRect(pos.x + 7 * u, pos.y + 8 * u, 10 * u, 9 * u);

ctx.fillStyle = "#9c9b8e";
ctx.fillRect(pos.x + 9 * u, pos.y + 5 * u, 6 * u, 6 * u);

ctx.fillStyle = "#cbc9b8";
ctx.fillRect(pos.x + 10 * u, pos.y + 5 * u, 3 * u, 2 * u);

}
for (const tree of world.trees) {
const pos = screenPosition(tree.x, tree.y);
if (!pos) continue;
const u = pos.unit;

ctx.fillStyle = "#304b32";
ctx.fillRect(pos.x + 10 * u, pos.y + 14 * u, 5 * u, 8 * u);

ctx.fillStyle = "#263f2d";
ctx.fillRect(pos.x + 4 * u, pos.y + 7 * u, 16 * u, 12 * u);

ctx.fillStyle = "#557748";
ctx.fillRect(pos.x + 7 * u, pos.y + 3 * u, 10 * u, 10 * u);

}
for (const place of world.landmarks) {
const pos = screenPosition(place.x, place.y);
if (!pos) continue;
const u = pos.unit;

if (place.type === "cave") {
  // Маленький хорошо различимый вход в отдельный подземный мир.
  ctx.fillStyle = "#77796f";
  ctx.fillRect(pos.x + 4 * u, pos.y + 8 * u, 16 * u, 14 * u);

  ctx.fillStyle = "#171816";
  ctx.fillRect(pos.x + 7 * u, pos.y + 11 * u, 10 * u, 11 * u);

  ctx.fillStyle = "#c5c4b2";
  ctx.fillRect(pos.x + 8 * u, pos.y + 8 * u, 8 * u, 3 * u);
} else {
  ctx.fillStyle = "#65543c";
  ctx.fillRect(pos.x + 7 * u, pos.y + 12 * u, 10 * u, 8 * u);

  ctx.fillStyle = "#c1a06a";
  ctx.fillRect(pos.x + 9 * u, pos.y + 9 * u, 6 * u, 6 * u);
}

}
const playerPos = screenPosition(player.x, player.y);
if (playerPos) {
const u = playerPos.unit;
ctx.fillStyle = "#18211f";
ctx.fillRect(
  playerPos.x + 7 * u,
  playerPos.y + 11 * u,
  11 * u,
  11 * u
);

ctx.fillStyle = "#d2ae83";
ctx.fillRect(
  playerPos.x + 8 * u,
  playerPos.y + 4 * u,
  9 * u,
  8 * u
);

ctx.fillStyle = "#ddd3b1";
ctx.fillRect(
  playerPos.x + 9 * u,
  playerPos.y + 2 * u,
  7 * u,
  3 * u
);

}
}
