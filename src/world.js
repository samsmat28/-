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
const islandEdge = dx * dx + dy * dy + noise(x, y, 0.08) * 0.08;
if (islandEdge > 1) return "water";

const riverCenter =
  37 + Math.sin(y * 0.14) * 7 + Math.sin(y * 0.055) * 5;
const riverWidth = 1.15 + (Math.sin(y * 0.21) + 1) * 0.35;

if (Math.abs(x - riverCenter) < riverWidth) return "river";

const ridgeCenter =
  48 + Math.sin(x * 0.12) * 1.8 + Math.sin(x * 0.29) * 0.7;
const ridgeDistance = Math.abs(y - ridgeCenter);
const mountainNoise = noise(x + 13, y, 0.18);

// Один горный хребет в северной части острова.
if (x > 34 && x < 66 && ridgeDistance < 3.2 + mountainNoise) {
  return "mountain";
}

// Снег лежит только на верхних участках хребта.
if (
  x > 37 &&
  x < 63 &&
  y < 16 &&
  ridgeDistance < 2.2 + mountainNoise
) {
  return "snow";
}

// Пустыня на востоке, с неровным краем.
const desertEdge = 75 + noise(x, y + 40, 0.11) * 7;
if (x > desertEdge && y > 13 && y < 59) return "desert";

// Болото на юго-западе.
const swampEdge = 27 + noise(x - 20, y, 0.1) * 5;
if (x < swampEdge && y > 45) return "swamp";

// Лесные массивы разделены открытыми полянами.
const forestAmount =
  noise(x, y, 0.13) +
  noise(x + 21, y - 13, 0.07);

if (forestAmount > -0.02) return "forest";
return "field";

}
for (let y = 0; y < height; y++) {
const row = [];
for (let x = 0; x < width; x++) {
  row.push(terrainAt(x, y));
}

tiles.push(row);

}
// Узкая переходная полоса по краям биомов; сама карта не перерисовывается поверх себя.
const originalTiles = tiles.map(function(row) {
return row.slice();
});
for (let y = 1; y < height - 1; y++) {
for (let x = 1; x < width - 1; x++) {
const current = originalTiles[y][x];
  if (
    current === "water" ||
    current === "river" ||
    current === "mountain" ||
    current === "snow"
  ) {
    continue;
  }

  let touchesWater = false;
  let touchesMountain = false;

  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const neighbor = originalTiles[y + oy][x + ox];

      if (neighbor === "water" || neighbor === "river") {
        touchesWater = true;
      }

      if (neighbor === "mountain") {
        touchesMountain = true;
      }
    }
  }

  if (touchesMountain && current !== "desert" && current !== "swamp") {
    tiles[y][x] = "field";
  } else if (touchesWater && current === "desert") {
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
  if (tiles[y][x] === "mountain" && random() < 0.18) {
    rocks.push({ x: x, y: y });
  }
}

}
const landmarks = [
{ x: 49, y: 46, icon: "cave", name: "Вход в пещеру", type: "cave" },
{ x: 69, y: 35, icon: "ruin", name: "Старые руины", type: "ruin" },
{ x: 31, y: 54, icon: "ruin", name: "Заброшенные руины", type: "ruin" },
{ x: 82, y: 39, icon: "oasis", name: "Оазис", type: "oasis" }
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
// Камни рисуются внутри drawWorld, поверх горного рельефа.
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
  // Каменная рамка и тёмный арочный вход у основания хребта.
  ctx.fillStyle = "#48483f";
  ctx.fillRect(pos.x + 3 * u, pos.y + 6 * u, 18 * u, 16 * u);

  ctx.fillStyle = "#171816";
  ctx.fillRect(pos.x + 7 * u, pos.y + 10 * u, 10 * u, 12 * u);

  ctx.fillStyle = "#d0cdbb";
  ctx.fillRect(pos.x + 7 * u, pos.y + 7 * u, 10 * u, 3 * u);

  ctx.fillStyle = "#a19f90";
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

  const icon = place.type === "oasis" ? "●" : "⌂";
  ctx.fillText(icon, pos.x + scale / 2, pos.y + 18 * u);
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
