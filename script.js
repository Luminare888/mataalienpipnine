const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const meteorImg = new Image();
meteorImg.src = "https://i.imgur.com/nNOSmQ0.png";

// Nave
const ship = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 30,
  w: 40,
  h: 15,
  speed: 3
};

let bullets = [];
let meteors = [];
let keys = {};
let destroyed = 0;
let hits = 0;
let maxHits = 5;
let win = false;
let gameRunning = false; // Control del juego

document.addEventListener("keydown", e => keys[e.code] = true);
document.addEventListener("keyup", e => keys[e.code] = false);

// Función para disparar
function shoot() {
  bullets.push({
    x: ship.x + ship.w / 2 - 2,
    y: ship.y,
    w: 4,
    h: 10,
    s: 7
  });
}

// Función para generar meteoritos
function spawnMeteor() {
  if (!gameRunning) return; // solo mientras el juego corre
  meteors.push({
    x: Math.random() * (canvas.width - 25),
    y: -30,
    r: 14,
    s: 1.2 + Math.random() * 1.8
  });
}

let meteorInterval;

// Update
function update() {
  if (win) return;

  if (keys["ArrowLeft"] && ship.x > 0) ship.x -= ship.speed;
  if (keys["ArrowRight"] && ship.x + ship.w < canvas.width) ship.x += ship.speed;
  if (keys["Space"]) {
    shoot();
    keys["Space"] = false;
  }

  bullets.forEach(b => b.y -= b.s);
  bullets = bullets.filter(b => b.y > 0);

  meteors.forEach(m => m.y += m.s);

  meteors.forEach((m, mi) => {
    // Colisión con la nave
    if (
      ship.x < m.x + m.r * 2 &&
      ship.x + ship.w > m.x &&
      ship.y < m.y + m.r * 2 &&
      ship.y + ship.h > m.y
    ) {
      meteors.splice(mi, 1);
      hits++;
      if (hits >= maxHits) {
        alert("Has perdido! Vuelve a pulsar el icono de inicio...");
        resetGame();
      }
    }

    // Colisión con balas
    bullets.forEach((b, bi) => {
      if (
        b.x < m.x + m.r * 2 &&
        b.x + b.w > m.x &&
        b.y < m.y + m.r * 2 &&
        b.y + b.h > m.y
      ) {
        meteors.splice(mi, 1);
        bullets.splice(bi, 1);
        destroyed++;
        if (destroyed >= 10) win = true;
      }
    });
  });
}

// Draw
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!win) {
    // Nave
    ctx.fillStyle = "#6e6aec";
    ctx.beginPath();
    ctx.moveTo(ship.x + ship.w / 2, ship.y);
    ctx.lineTo(ship.x, ship.y + ship.h);
    ctx.lineTo(ship.x + ship.w, ship.y + ship.h);
    ctx.closePath();
    ctx.fill();

    // Balas
    ctx.fillStyle = "#fff";
    bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

    // Meteoritos
    meteors.forEach(m => {
      ctx.drawImage(meteorImg, m.x, m.y, m.r * 2.5, m.r * 2);
    });

    // HUD
    ctx.fillStyle = "#6e6aec";
    ctx.font = "14px Motest";
    ctx.fillText(`DESTRUIDOS ${destroyed}/10`, 10, 18);
    ctx.fillText(`VIDAS: ${maxHits - hits}`, 10, 38);
  }

  // Mensaje final
  if (win) {
    ctx.fillStyle = "#D29B52";
    ctx.font = "20px Motest";
    ctx.fillText(
      "VIDA MILITAR, ORDEN FERREO Y VOLUNTAD BRUTAL",
      23,
      230,
      600
    );
  }
}

// Loop del juego
function loop() {
  update();
  draw();
  if (gameRunning) requestAnimationFrame(loop);
}

// Reiniciar juego
function resetGame() {
  ship.x = canvas.width / 2 - 20;
  ship.y = canvas.height - 30;
  bullets = [];
  meteors = [];
  destroyed = 0;
  hits = 0;
  win = false;
  gameRunning = false;
  clearInterval(meteorInterval);
}

// Botón para iniciar
document.getElementById("startButton").addEventListener("click", () => {
  if (!gameRunning) {
    gameRunning = true;
    meteorInterval = setInterval(spawnMeteor, 900);
    loop();
  }
});

// Función para que el bot hable
function sayPhrase(phrase) {
  const mouth = document.querySelector(".bot .mouth");
  const speech = document.getElementById("speech");
  speech.textContent = "";
  mouth.classList.add("talking");

  let i = 0;
  const interval = setInterval(() => {
    speech.textContent += phrase[i];
    i++;
    if (i >= phrase.length) {
      clearInterval(interval);
      mouth.classList.remove("talking");
    }
  }, 35); // velocidad de aparición de cada letra
}

// Hacer que el bot hable automáticamente al cargar
window.addEventListener("load", () => {
  sayPhrase("Bienvenido a la memoria virtual de Pip-Nine! Para desvelar fragmentos del pasado de Nine deberas superar unas pruebas que te daran pistas. Quedate con las pistas que serviran mas adelante. En esta prueba tendras que utilizar las flechas del teclado y el espacio para destruir a 10 alienigenas. Una vez que lo hayas conseguido: la pista se mostrara en pantalla. Para iniciar pulsa el icono de encender del panel izquierdo.");
});
