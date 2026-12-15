const canvas = document.querySelector("#isometric");
const ctx = canvas.getContext("2d");
const tileWidth = 48;
const tileHeight = 24;
const mapWidth = 18;
const mapHeight = 14;
const originX = canvas.width / 2;
const originY = 110;
let seed = 19371;
function random() {
seed = (seed * 16807) % 2147483647;
return (seed - 1) / 2147483646;
}
function isoPoint(x, y) {
return {
x: originX + (x - y) * tileWidth / 2,
y: originY + (x + y) * tileHeight / 2
};
}
function drawDiamond(x, y, color) {
ctx.fillStyle = color;
ctx.beginPath();
ctx.moveTo(x, y);
ctx.lineTo(x + tileWidth / 2, y + tileHeight / 2);
ctx.lineTo(x, y + tileHeight);
ctx.lineTo(x - tileWidth / 2, y + tileHeight / 2);
ctx.closePath();
ctx.fill();
}
function drawTile(x, y) {
const point = isoPoint(x, y);
const shade = Math.floor(random() * 4);
const greens = ["#526d3e", "#597444", "#617b49", "#4b663a"];
drawDiamond(point.x, point.y, greens[shade]);
// Небольшие травинки и пятна земли
if (random() > 0.54) {
ctx.fillStyle = random() > 0.5 ? "#788451" : "#3e5936";
ctx.fillRect(point.x - 7 + random() * 14, point.y + 9 + random() * 7, 3, 2);
}
// Тонкий контур делает ромбические тайлы читаемыми
ctx.strokeStyle = "rgba(25, 38, 24, 0.18)";
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(point.x, point.y);
ctx.lineTo(point.x + tileWidth / 2, point.y + tileHeight / 2);
ctx.lineTo(point.x, point.y + tileHeight);
ctx.lineTo(point.x - tileWidth / 2, point.y + tileHeight / 2);
ctx.closePath();
ctx.stroke();
}
function drawTree(x, y, size) {
const point = isoPoint(x, y);
// Тень
ctx.fillStyle = "rgba(18, 27, 18, 0.35)";
ctx.beginPath();
ctx.ellipse(point.x + 7, point.y + 16, size * 0.55, 8, 0, 0, Math.PI * 2);
ctx.fill();
// Ствол
ctx.fillStyle = "#59412b";
ctx.fillRect(point.x - 5, point.y - size * 0.2, 10, size * 0.75);
// Пиксельные ярусы кроны
ctx.fillStyle = "#29462e";
ctx.fillRect(point.x - size * 0.48, point.y - size, size * 0.96, size * 0.55);
ctx.fillRect(point.x - size * 0.34, point.y - size * 1.28, size * 0.68, size * 0.46);
ctx.fillRect(point.x - size * 0.17, point.y - size * 1.5, size * 0.34, size * 0.34);
ctx.fillStyle = "#456b3a";
ctx.fillRect(point.x - size * 0.31, point.y - size * 0.92, size * 0.42, size * 0.18);
ctx.fillRect(point.x - size * 0.16, point.y - size * 1.23, size * 0.27, size * 0.16);
ctx.fillStyle = "#6b8143";
ctx.fillRect(point.x - size * 0.08, point.y - size * 1.43, size * 0.12, size * 0.12);
}
function drawPlayer(x, y) {
const point = isoPoint(x, y);
ctx.fillStyle = "rgba(18, 27, 18, 0.4)";
ctx.beginPath();
ctx.ellipse(point.x + 5, point.y + 14, 11, 5, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#29343a";
ctx.fillRect(point.x - 7, point.y - 7, 14, 19);
ctx.fillStyle = "#d4ad83";
ctx.fillRect(point.x - 6, point.y - 20, 12, 13);
ctx.fillStyle = "#342c27";
ctx.fillRect(point.x - 7, point.y - 22, 14, 5);
}
function drawScene() {
ctx.clearRect(0, 0, canvas.width, canvas.height);
// Тёмная зелёная подложка за краями поляны
ctx.fillStyle = "#24382a";
ctx.fillRect(0, 0, canvas.width, canvas.height);
// Земля: ромбическая сетка с затемнёнными боковыми гранями
for (let y = 0; y < mapHeight; y++) {
for (let x = 0; x < mapWidth; x++) {
drawTile(x, y);
}
}
// Отдельные деревья, расставленные по краям и внутри поляны
const trees = [
[2, 2, 48], [5, 1, 42], [9, 2, 52], [14, 2, 46],
[16, 5, 48], [2, 7, 53], [5, 9, 44], [13, 8, 50],
[16, 10, 45], [3, 12, 48], [10, 12, 44], [15, 13, 50],
[7, 4, 39], [12, 5, 40]
];
for (const tree of trees) {
drawTree(tree[0], tree[1], tree[2]);
}
// Персонаж стоит на открытой поляне
drawPlayer(8, 7);
// Лёгкий заголовок внутри сцены
ctx.fillStyle = "rgba(18, 27, 22, 0.72)";
ctx.fillRect(18, 18, 250, 42);
ctx.fillStyle = "#e8e2cf";
ctx.font = "16px system-ui, sans-serif";
ctx.textAlign = "left";
ctx.fillText("Изометрическая поляна — тест", 30, 45);
}
drawScene();
