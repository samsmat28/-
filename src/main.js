import { createWorld, drawWorld } from "./world.js";
const canvas = document.querySelector("#world");
const ctx = canvas.getContext("2d");
const message = document.querySelector("#message");
const mapButton = document.querySelector("#mapButton");
const world = createWorld();
const player = { x: 48, y: 37 };
let fullMap = false;
function render() {
drawWorld(ctx, canvas, world, player, fullMap);
}
function terrainName(type) {
const names = {
forest: "лес",
field: "луг",
mountain: "горы",
snow: "снег",
desert: "пустыня",
swamp: "болото"
};
return names[type] || "остров";
}
function move(dx, dy) {
const x = player.x + dx;
const y = player.y + dy;
const terrain = world.tiles[y] && world.tiles[y][x];
if (!terrain || terrain === "water" || terrain === "river") {
return;
}
player.x = x;
player.y = y;
let landmarkName = "";
for (const place of world.landmarks) {
const distance = Math.abs(place.x - x) + Math.abs(place.y - y);
if (distance < 4) {
landmarkName = place.name;
break;
}
}
if (landmarkName) {
message.textContent = "Рядом: " + landmarkName;
} else {
message.textContent = "Местность: " + terrainName(terrain);
}
render();
}
mapButton.addEventListener("click", function() {
fullMap = !fullMap;
if (fullMap) {
mapButton.textContent = "Вернуться к игроку";
message.textContent = "Полная карта острова";
} else {
mapButton.textContent = "Показать карту";
message.textContent = "Ты вернулся к исследованию";
}
render();
});
window.addEventListener("keydown", function(event) {
const key = event.key.toLowerCase();
const moves = {
arrowup: [0, -1],
w: [0, -1],
arrowdown: [0, 1],
s: [0, 1],
arrowleft: [-1, 0],
a: [-1, 0],
arrowright: [1, 0],
d: [1, 0]
};
const direction = moves[key];
if (direction) {
event.preventDefault();
move(direction[0], direction[1]);
}
});
render();
