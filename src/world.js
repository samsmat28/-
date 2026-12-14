export function createWorld() {
let seed = 84721;
function random() {
seed = (seed * 16807) % 2147483647;
return (seed - 1) / 2147483646;
}
const width = 100;
const height = 70;
function terrainAt(x, y) {
const nx = x / width;
const ny = y / height;
const island =
((x - 49) ** 2) / 2450 +
((y - 35) ** 2) / 1050;
if (island > 1) return "water";
if (ny < 0.19 && island < 0.92) return "snow";
if (nx > 0.76 && ny > 0.2 && ny < 0.78) return "desert";
if (nx < 0.31 && ny > 0.58) return "swamp";

const mountain =
  Math.sin(x * 0.24) +
  Math.cos(y * 0.31) +
  Math.sin((x + y) * 0.17);

if (
  (ny > 0.35 && ny < 0.63 && mountain > 1.65) ||
  (ny > 0.78 && nx > 0.35 && nx < 0.7 && mountain > 1.2)
) {
  return "mountain";
}

const riverX =
  44 + Math.sin(y * 0.12) * 8 + Math.sin(y * 0.045) * 6;

if (Math.abs(x - riverX) < 1.4) return "river";

return random() > 0.27 ? "forest" : "field";

}
const tiles = Array.from({ length: height }, (, y) =>
Array.from({ length: width }, (, x) => terrainAt(x, y))
);
const colors = {
water: ["#347888", "#397f8a", "#316f7c"],
river: ["#438c96", "#4b98a0", "#3b7d8b"],
forest: ["#42633b", "#496e3f", "#3d5c38", "#517746"],
field: ["#718447", "#7b8d4b", "#687b42"],
mountain: ["#77786b", "#858477", "#6e7068"],
snow: ["#c5c6b6", "#d4d2c2", "#b8c5c2"],
desert: ["#b89a5e", "#c5a867", "#ad8d52"],
swamp: ["#59664a", "#626d4c", "#515f46"],
};
const trees = [];
const rocks = [];
for (let y = 2; y < height - 2; y++) {
for (let x = 2; x < width - 2; x++) {
if (tiles[y][x] === "forest" && random() < 0.2) {
trees.push({ x, y });
}
  if (tiles[y][x] === "mountain" && random() < 0.1) {
    rocks.push({ x, y });
  }
}

}
const landmarks = [
{ x: 69, y: 33, icon: "⌂", name: "Старые руины" },
{ x: 31, y: 54, icon: "⌂", name: "Заброшенный лагерь" },
{ x: 81, y: 48, icon: "●", name: "Оазис" },
{ x: 50, y: 10, icon: "▲", name: "Ледяная пещера" },
];
return {
width,
height,
tiles,
colors,
trees,
rocks,
landmarks,
};
}
export function drawWorld(ctx, canvas, world, player, fullMap) {
const tileSize = 24;
const viewCols = canvas.width / tileSize;
const viewRows = canvas.height / tileSize;
let scale;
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
scale = tileSize;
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
const terrain = world.tiles[my]?.[mx] || "water";
const palette = world.colors[terrain];
const shade = (mx * 17 + my * 31) % palette.length;
const px = sx * scale;
const py = sy * scale;
  ctx.fillStyle = palette[shade];
  ctx.fillRect(px, py, scale, scale);
  ctx.strokeStyle = "#18241d20";
  ctx.lineWidth = 1;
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
};

}
for (const tree of world.trees) {
const pos = screenPosition(tree.x, tree.y);
if (!pos) continue;
const unit = scale / 24;
ctx.fillStyle = "#304b32";
ctx.fillRect(pos.x + 10 * unit, pos.y + 12 * unit, 5 * unit, 10 * unit);
ctx.fillStyle = "#263f2d";
ctx.fillRect(pos.x + 5 * unit, pos.y + 5 * unit, 15 * unit, 13 * unit);
ctx.fillStyle = "#557748";
ctx.fillRect(pos.x + 8 * unit, pos.y + 2 * unit, 10 * unit, 9 * unit);

}
for (const rock of world.rocks) {
const pos = screenPosition(rock.x, rock.y);
if (!pos) continue;
const unit = scale / 24;
ctx.fillStyle = "#a9aa99";
ctx.fillRect(pos.x + 5 * unit, pos.y + 10 * unit, 14 * unit, 10 * unit);
ctx.fillStyle = "#c1c0ae";
ctx.fillRect(pos.x + 9 * unit, pos.y + 6 * unit, 8 * unit, 8 * unit);

}
for (const place of world.landmarks) {
const pos = screenPosition(place.x, place.y);
if (!pos) continue;
const unit = scale / 24;
ctx.fillStyle = "#332f28";
ctx.fillRect(pos.x + 3 * unit, pos.y + 5 * unit, 18 * unit, 15 * unit);
ctx.fillStyle = "#bd9b61";
ctx.fillRect(pos.x + 7 * unit, pos.y + 9 * unit, 10 * unit, 11 * unit);
ctx.fillStyle = "#e2d3a6";
ctx.font = `${Math.max(7, 16 * unit)}px monospace`;
ctx.textAlign = "center";
ctx.fillText(place.icon, pos.x + scale / 2, pos.y + 17 * unit);

}
const playerPos = screenPosition(player.x, player.y);
if (playerPos) {
const unit = scale / 24;
ctx.fillStyle = "#18211f";
ctx.fillRect(
playerPos.x + 7 * unit,
playerPos.y + 11 * unit,
11 * unit,
11 * unit
);
ctx.fillStyle = "#d2ae83";
ctx.fillRect(
playerPos.x + 8 * unit,
playerPos.y + 4 * unit,
9 * unit,
8 * unit
);
ctx.fillStyle = "#ddd3b1";
ctx.fillRect(
playerPos.x + 9 * unit,
playerPos.y + 2 * unit,
7 * unit,
3 * unit
);
}
}
