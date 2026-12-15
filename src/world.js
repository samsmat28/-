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
function terrainAt(x, y) {
const dx = (x - 49) / 48;
const dy = (y - 35) / 32;
const edgeNoise = noise(x, y, 0.08) * 0.08;
const islandShape = dx * dx + dy * dy + edgeNoise;
if (islandShape > 1) return "water";

const north = y < 16;
const east = x > 72;
const southwest = x < 30 && y > 45;

const ridgeCenter =
  45 + Math.sin(y * 0.16) * 4 + Math.sin(y * 0.07) * 3;
const ridgeDistance = Math.abs(x - ridgeCenter);
const ridgeNoise = noise(x, y, 0.22);

if (north && islandShape < 0.9) return "snow";

if (ridgeDistance < 3.2 + ridgeNoise * 1.4 && y > 8 && y < 63) {
  return "mountain";
}

if (east) return "desert";
if (southwest) return "swamp";

const riverCenter =
  37 + Math.sin(y * 0.14) * 7 + Math.sin(y * 0.055) * 5;
const riverWidth = 1.15 + (Math.sin(y * 0.21) + 1) * 0.35;

if (Math.abs(x - riverCenter) < riverWidth) return "river";

const forestAmount = noise(x, y, 0.13) + noise(x + 21, y - 13, 0.07);

if (forestAmount > -0.15) return "forest";
return "field";

}
for (let y = 0; y < height; y++) {
const row = [];
for (let x = 0; x < width; x++) {
  row.push(terrainAt(x, y));
}

tiles.push(row);

}
// Смягчаем края биомов небольшими переходными участками.
for (let y = 1; y < height - 1; y++) {
for (let x = 1; x < width - 1; x++) {
const current = tiles[y][x];
if (current === "water" || current === "river" || current === "mountain") {
continue;
}
  let nearbyWater = 0;
  let nearbyMountain = 0;

  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const neighbor = tiles[y + oy][x + ox];
      if (neighbor === "water" || neighbor === "river") nearbyWater++;
      if (neighbor === "mountain") nearbyMountain++;
    }
  }

  if (nearbyMountain > 0 && current !== "snow") {
    tiles[y][x] = "mountain";
  } else if (nearbyWater > 0 && current === "desert") {
    tiles[y][x] = "field";
  }
}

}
const trees = [];
const rocks = [];
for (let y = 2; y < height - 2; y++) {
for (let x = 2; x < width - 2; x++) {
if (tiles[y][x] === "forest" && random() < 0.24) {
trees.push({ x: x, y: y });
}
  if (tiles[y][x] === "mountain" && random() < 0.12) {
    rocks.push({ x: x, y: y });
  }
}

}
// Оставляем несколько открытых полян рядом с хребтом.
const clearings = [
{ x: 54, y: 29, radius: 4 },
{ x: 61, y: 43, radius: 5 }
];
for (const clearing of clearings) {
for (let y = clearing.y - clearing.radius; y <= clearing.y + clearing.radius; y++) {
for (let x = clearing.x - clearing.radius; x <= clearing.x + clearing.radius; x++) {
const dx = x - clearing.x;
const dy = y - clearing.y;
    if (
      dx * dx + dy * dy <= clearing.radius * clearing.radius &&
      tiles[y] &&
      tiles[y][x] !== "water" &&
      tiles[y][x] !== "river"
    ) {
      tiles[y][x] = "field";
    }
  }
}

}
const landmarks = [
{ x: 49, y: 12, icon: "⌂", name: "Пещера в горе", type: "cave" },
{ x: 68, y: 35, icon: "⌂", name: "Старые руины", type: "ruin" },
{ x: 29, y: 54, icon: "⌂", name: "Заброшенные руины", type: "ruin" },
{ x: 81, y: 48, icon: "●", name: "Оазис", type: "oasis" }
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
const terrain = world.tiles[my] && world.tiles[my][mx]
? world.tiles[my][mx]
: "water";
  const palette = world.colors[terrain];
  const shade = Math.abs(mx * 17 + my * 31) % palette.length;
  const px = sx * scale;
  const py = sy * scale;

  ctx.fillStyle = palette[shade];
  ctx.fillRect(px, py, scale, scale);

  ctx.strokeStyle = "#18241d18";
  ctx.lineWidth = Math.max(0.5, scale / 24);
  ctx.strokeRect(px, py, scale, scale);

  if (terrain === "field" && (mx * 7 + my * 11) % 9 === 0) {
    ctx.fillStyle = "#9a9a5a";
    ctx.fillRect(
      px + scale * 0.35,
      py + scale * 0.35,
      Math.max(1, scale * 0.12),
      Math.max(1, scale * 0.12)
    );
  }

  if (terrain === "snow" && (mx + my) % 8 === 0) {
    ctx.fillStyle = "#e6e2d2";
    ctx.fillRect(
      px + scale * 0.3,
      py + scale * 0.3,
      Math.max(1, scale * 0.15),
      Math.max(1, scale * 0.15)
    );
  }

  if (terrain === "desert" && (mx + my) % 11 === 0) {
    ctx.fillStyle = "#d4b977";
    ctx.fillRect(
      px + scale * 0.28,
      py + scale * 0.68,
      Math.max(1, scale * 0.18),
      Math.max(1, scale * 0.06)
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
// Скальные тайлы получают светлые и тёмные грани, чтобы хребет выглядел объёмнее.
for (const rock of world.rocks) {
const pos = screenPosition(rock.x, rock.y);
if (!pos) continue;
const u = pos.unit;
ctx.fillStyle = "#555950";
ctx.fillRect(pos.x + 3 * u, pos.y + 8 * u, 18 * u, 13 * u);

ctx.fillStyle = "#929387";
ctx.fillRect(pos.x + 5 * u, pos.y + 5 * u, 11 * u, 10 * u);

ctx.fillStyle = "#c5c4b2";
ctx.fillRect(pos.x + 8 * u, pos.y + 3 * u, 6 * u, 6 * u);

ctx.fillStyle = "#e0dfd0";
ctx.fillRect(pos.x + 9 * u, pos.y + 3 * u, 3 * u, 2 * u);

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
  // Тёмная арка у основания горы.
  ctx.fillStyle = "#403f38";
  ctx.fillRect(pos.x + 3 * u, pos.y + 7 * u, 18 * u, 15 * u);

  ctx.fillStyle = "#171816";
  ctx.fillRect(pos.x + 7 * u, pos.y + 10 * u, 10 * u, 12 * u);

  ctx.fillStyle = "#b9b7a4";
  ctx.fillRect(pos.x + 6 * u, pos.y + 7 * u, 12 * u, 3 * u);

  ctx.fillStyle = "#7b7b70";
  ctx.fillRect(pos.x + 4 * u, pos.y + 10 * u, 3 * u, 10 * u);
  ctx.fillRect(pos.x + 17 * u, pos.y + 10 * u, 3 * u, 10 * u);
} else {
  ctx.fillStyle = "#332f28";
  ctx.fillRect(pos.x + 4 * u, pos.y + 8 * u, 16 * u, 13 * u);

  ctx.fillStyle = "#bd9b61";
  ctx.fillRect(pos.x + 7 * u, pos.y + 11 * u, 10 * u, 10 * u);

  ctx.fillStyle = "#e2d3a6";
  ctx.font = Math.max(7, 14 * u) + "px monospace";
  ctx.textAlign = "center";
  ctx.fillText(place.icon, pos.x + scale / 2, pos.y + 18 * u);
}

}
const playerPos = screenPosition(player.x, player.y);
if (playerPos) {
const u = playerPos.unit;
ctx.fillStyle = "#18211f";
ctx.fillRect(playerPos.x + 7 * u, playerPos.y + 11 * u, 11 * u, 11 * u);

ctx.fillStyle = "#d2ae83";
ctx.fillRect(playerPos.x + 8 * u, playerPos.y + 4 * u, 9 * u, 8 * u);

ctx.fillStyle = "#ddd3b1";
ctx.fillRect(playerPos.x + 9 * u, playerPos.y + 2 * u, 7 * u, 3 * u);

}
}
