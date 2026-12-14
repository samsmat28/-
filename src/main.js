const canvas = document.querySelector("#game");
const ctx = canvas?.getContext("2d");
if (!canvas || !ctx) {
console.error("Не найден canvas #game. Проверь index.html.");
} else {
const tile = 32;
const cols = Math.floor(canvas.width / tile);
const rows = Math.floor(canvas.height / tile);
const player = {
x: Math.floor(cols / 2),
y: Math.floor(rows / 2),
};
function drawTile(x, y, color) {
ctx.fillStyle = color;
ctx.fillRect(x * tile, y * tile, tile, tile);
}
function draw() {
ctx.clearRect(0, 0, canvas.width, canvas.height);
// Вода
for (let y = 0; y < rows; y++) {
  for (let x = 0; x < cols; x++) {
    drawTile(x, y, (x + y) % 2 ? "#387c91" : "#34768a");
  }
}

// Остров
const centerX = cols / 2;
const centerY = rows / 2;
for (let y = 2; y < rows - 2; y++) {
  for (let x = 2; x < cols - 2; x++) {
    const distance =
      ((x - centerX) ** 2) / 42 +
      ((y - centerY) ** 2) / 20;

    if (distance < 1) {
      drawTile(x, y, (x + y) % 3 ? "#567d45" : "#648b4e");
    }
  }
}

// Песчаный берег
for (let y = 2; y < rows - 2; y++) {
  for (let x = 2; x < cols - 2; x++) {
    const distance =
      ((x - centerX) ** 2) / 42 +
      ((y - centerY) ** 2) / 20;

    if (distance >= 0.78 && distance < 1) {
      drawTile(x, y, "#c2a66b");
    }
  }
}

// Персонаж
ctx.fillStyle = "#263238";
ctx.fillRect(player.x * tile + 8, player.y * tile + 6, 16, 20);
ctx.fillStyle = "#d8b28a";
ctx.fillRect(player.x * tile + 10, player.y * tile + 2, 12, 10);

}
function movePlayer(event) {
const key = event.key.toLowerCase();
const moves = {
arrowup: [0, -1],
w: [0, -1],
arrowdown: [0, 1],
s: [0, 1],
arrowleft: [-1, 0],
a: [-1, 0],
arrowright: [1, 0],
d: [1, 0],
};
if (!moves[key]) return;
event.preventDefault();

const [dx, dy] = moves[key];
const nextX = player.x + dx;
const nextY = player.y + dy;

if (
  nextX > 1 &&
  nextX < cols - 2 &&
  nextY > 1 &&
  nextY < rows - 2
) {
  player.x = nextX;
  player.y = nextY;
  draw();
}

}
window.addEventListener("keydown", movePlayer);
draw();
}
