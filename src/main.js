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
return {
forest: "лес",
field: "луг",
mountain: "горы",
snow: "снег",
desert: "пустыня",
swamp: "болото",
}[type] || "остров";
}
function move(dx, dy) {
const x = player.x + dx;
const y = player.y + dy;
const terrain = world.tiles[y]?.[x];
if (!terrain || terrain === "water" || terrain === "river") return;
player.x = x;
player.y = y;
const landmark = world.landmarks.find(place =>
Math.abs(place.x - x) + Math.abs(place.y - y) < 4
);
message.textContent = landmark
? Рядом: ${landmark.name}
: Местность: ${terrainName(terrain)};
render();
}
mapButton.addEventListener("click", () => {
fullMap = !fullMap;
mapButton.textContent = fullMap
? "Вернуться к игроку"
: "Показать карту";
message.textContent = fullMap
? "Полная карта острова"
: "Ты вернулся к исследованию";
render();
});
window.addEventListener("keydown", event => {
const key = event.key.toLowerCase();
const moves = {
arrowup: [0, -1], w: [0, -1],
arrowdown: [0, 1], s: [0, 1],
arrowleft: [-1, 0], a: [-1, 0],
arrowright: [1, 0], d: [1, 0],
};
if (moves[key]) {
event.preventDefault();
move(...moves[key]);
}
});
render();
