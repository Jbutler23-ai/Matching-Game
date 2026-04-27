const game = document.getElementById("game");
const movesText = document.getElementById("moves");
const timeText = document.getElementById("time");
const bestText = document.getElementById("best");
const difficultySelect = document.getElementById("difficulty");

let flipped = [];
let moves = 0;
let timer = 0;
let interval;

const emojis = ["🍎","🍌","🍇","🍒","🍉","🥝","🍍","🥑","🍓","🥥","🍑","🍋","🍊","🍏","🍈","🍐","🥭","🍅","🌽","🥕","🍆","🥔","🥦","🧄","🧅","🥬","🌶️","🥜","🍞","🧀","🍖","🍗"];

function startGame() {
  clearInterval(interval);
  game.innerHTML = "";
  flipped = [];
  moves = 0;
  timer = 0;

  movesText.textContent = "Moves: 0";
  timeText.textContent = "Time: 0s";

  const size = parseInt(difficultySelect.value);
  game.style.gridTemplateColumns = `repeat(${size}, 70px)`;

  let needed = (size * size) / 2;
  let selected = emojis.slice(0, needed);
  let deck = shuffle([...selected, ...selected]);

  deck.forEach(val => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="inner">
        <div class="front"></div>
        <div class="back">${val}</div>
      </div>
    `;

    card.onclick = () => flip(card, val);
    game.appendChild(card);
  });

  interval = setInterval(() => {
    timer++;
    timeText.textContent = "Time: " + timer + "s";
  }, 1000);

  loadBest(size);
}

function flip(card, val) {
  if (flipped.length === 2 || card.classList.contains("flipped")) return;

  playBeep();
  card.classList.add("flipped");
  flipped.push({card, val});

  if (flipped.length === 2) {
    moves++;
    movesText.textContent = "Moves: " + moves;

    if (flipped[0].val === flipped[1].val) {
      flipped = [];
      checkWin();
    } else {
      setTimeout(() => {
        flipped.forEach(f => f.card.classList.remove("flipped"));
        flipped = [];
      }, 700);
    }
  }
}

function checkWin() {
  const total = document.querySelectorAll(".card").length;
  const flippedCount = document.querySelectorAll(".flipped").length;

  if (flippedCount === total) {
    clearInterval(interval);
    saveBest(timer);
    setTimeout(() => alert("You won in " + timer + " seconds!"), 300);
  }
}

function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

// SOUND
function playBeep() {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  osc.connect(ctx.destination);
  osc.start();
  setTimeout(() => osc.stop(), 100);
}

// LOCAL STORAGE
function saveBest(time) {
  const key = "best_" + difficultySelect.value;
  const best = localStorage.getItem(key);

  if (!best || time < best) {
    localStorage.setItem(key, time);
  }

  loadBest(difficultySelect.value);
}

function loadBest(size) {
  const best = localStorage.getItem("best_" + size);
  bestText.textContent = "Best: " + (best ? best + "s" : "--");
}