// ===============================
// Global data storage
// ===============================
let customData = null;
let heartInterval = null;
let interactionEnabled = false;

// ===============================
// Load JSON data
// ===============================
const fetchData = async () => {
    try {
        const response = await fetch("customize.json");
        const data = await response.json();
        customData = data;

        document.getElementById("name").innerText = data.name || "My Love";
        document.getElementById("greetingText").innerText = data.greetingText || "";
        document.getElementById("afterFightText").innerText = data.afterFightText || "";
        document.getElementById("realizationText").innerText = data.realizationText || "";
        document.getElementById("apologyText").innerText = data.apologyText || "";
        document.getElementById("questionText").innerText = data.questionText || "";
        document.getElementById("yesBtn").innerText = data.yesButton || "Yes ❤️";
        document.getElementById("noBtn").innerText = data.noButton || "No 💔";
        document.getElementById("mainWishText").innerText = data.mainWishText || "";
        document.getElementById("promiseText").innerText = data.promiseText || "";
        document.getElementById("imagePath").src = data.imagePath || "img/img17.jpg";

        createPolaroidGallery(data);
        createMemoriesGrid(data);

        return true;
    } catch (err) {
        console.error("JSON load failed:", err);
        return false;
    }
};

// ===============================
// Galleries
// ===============================
function createPolaroidGallery(data) {
    const gallery = document.getElementById("polaroidGallery");
    if (!gallery) return;

    gallery.innerHTML = "";
    const images = data.collageImages?.slice(0, 4) || [];
    const captions = data.memoryTexts || [];

    images.forEach((img, i) => {
        const div = document.createElement("div");
        div.className = "polaroid";
        div.innerHTML = `
            <img src="${img}">
            <p class="polaroid-caption">${captions[i] || `Memory ${i + 1}`}</p>
        `;
        gallery.appendChild(div);
    });
}

function createMemoriesGrid(data) {
    const grid = document.getElementById("memoriesGrid");
    if (!grid) return;

    grid.innerHTML = "";
    const images = data.collageImages || [];
    const captions = data.memoryTexts || [];

    images.forEach((img, i) => {
        const card = document.createElement("div");
        card.className = "memory-card";
        card.innerHTML = `
            <img src="${img}">
            <p class="memory-caption">${captions[i] || `Memory ${i + 1}`}</p>
        `;
        grid.appendChild(card);
    });
}

// ===============================
// Stage control
// ===============================
function showStage(num) {
    for (let i = 1; i <= 7; i++) {
        const s = document.getElementById(`stage${i}`);
        if (s) {
            s.style.display = "none";
            s.style.opacity = "0";
        }
    }

    const stage = document.getElementById(`stage${num}`);
    if (stage) {
        stage.style.display = "flex";
        setTimeout(() => {
            stage.style.transition = "opacity 1s ease";
            stage.style.opacity = "1";
        }, 50);
    }
}

// ===============================
// Animation flow
// ===============================
const startAnimation = () => {
    showStage(1);

    if (typeof gsap === "undefined") {
        startFallbackAnimation();
        return;
    }

    const tl = gsap.timeline();

    tl.from(".elegant-title", { y: -50, opacity: 0, duration: 1 })
      .from(".intro-text", { y: 20, opacity: 0, duration: 0.8 })
      .to({}, { duration: 2 })
      .to("#stage1", {
          opacity: 0,
          duration: 0.6,
          onComplete: () => {
              showStage(2);
              gsap.from(".heartfelt-box", { scale: 0.9, opacity: 0, duration: 0.8 });
          }
      })
      .to({}, { duration: 5 })
      .to("#stage2", {
          opacity: 0,
          duration: 0.6,
          onComplete: () => {
              showStage(3);
              gsap.from(".realization-container", { scale: 0.9, opacity: 0, duration: 0.8 });
          }
      })
      .to({}, { duration: 2.5 })
      .to("#stage3", {
          opacity: 0,
          duration: 0.6,
          onComplete: () => {
              showStage(4);
              gsap.from(".apology-box", { scale: 0.9, opacity: 0, duration: 0.8 });
          }
      })
      .to({}, { duration: 5 })
      .to("#stage4", {
          opacity: 0,
          duration: 0.6,
          onComplete: () => {
              showStage(5);
              gsap.from(".memory-header", { y: -30, opacity: 0, duration: 0.8 });
          }
      })
      .to({}, { duration: 5 })
      .to("#stage5", {
          opacity: 0,
          duration: 0.6,
          onComplete: () => {
              showStage(6);
              gsap.from(".question-box", { scale: 0.9, opacity: 0, duration: 0.8 });
              enableInteraction();
          }
      });
};

function startFallbackAnimation() {
    let stage = 1;
    const delays = [3500, 4000, 3500, 4000, 4000];

    function next() {
        if (stage >= 6) {
            enableInteraction();
            return;
        }
        showStage(++stage);
        setTimeout(next, delays[stage - 2]);
    }

    setTimeout(next, delays[0]);
}

// ===============================
// Interaction logic
// ===============================
function enableInteraction() {
    if (interactionEnabled) return;
    interactionEnabled = true;

    const noBtn = document.getElementById("noBtn");
    const yesBtn = document.getElementById("yesBtn");
    let attempts = 0;

    const moveNo = (e) => {
        e.preventDefault();
        attempts++;

        const rect = noBtn.getBoundingClientRect();
        const maxX = window.innerWidth - rect.width - 20;
        const maxY = window.innerHeight - rect.height - 20;

        const x = Math.random() * maxX - maxX / 2;
        const y = Math.random() * maxY - maxY / 2;

        gsap.to(noBtn, {
            x,
            y,
            scale: Math.max(0.6, 1 - attempts * 0.1),
            duration: 0.3
        });

        if (attempts >= 5) noBtn.innerText = "Really? 🥺";
        if (attempts >= 8) noBtn.innerText = "Fine... 😢";
    };

    noBtn.addEventListener("mouseenter", moveNo);
    noBtn.addEventListener("click", moveNo);
    noBtn.addEventListener("touchstart", moveNo);

    yesBtn.addEventListener("click", () => {
        yesBtn.disabled = true;
        noBtn.disabled = true;

        if (typeof confetti !== "undefined") {
            const end = Date.now() + 3000;
            (function frame() {
                confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 } });
                confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 } });
                if (Date.now() < end) requestAnimationFrame(frame);
            })();

            setTimeout(() => confetti({ particleCount: 200, spread: 100 }), 500);
        }

        setTimeout(() => {
            showStage(7);
            window.scrollTo({ top: 0, behavior: "smooth" });
        }, 1000);
    });
}

// ===============================
// Background hearts
// ===============================
function createHearts() {
    if (heartInterval) return;

    const container = document.querySelector(".hearts-container");
    const hearts = ["❤️", "💕", "💖", "💗", "💝", "💓"];

    heartInterval = setInterval(() => {
        const h = document.createElement("div");
        h.className = "heart";
        h.innerHTML = hearts[Math.floor(Math.random() * hearts.length)];
        h.style.left = Math.random() * 100 + "vw";
        h.style.fontSize = Math.random() * 15 + 20 + "px";
        h.style.animationDuration = Math.random() * 4 + 8 + "s";
        container.appendChild(h);
        setTimeout(() => h.remove(), 14000);
    }, 600);
}

function stopHearts() {
    clearInterval(heartInterval);
    heartInterval = null;
}

// ===============================
// Replay
// ===============================
function setupReplay() {
    const replay = document.getElementById("replay");
    if (!replay) return;

    replay.addEventListener("click", () => {
        stopHearts();
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => location.reload(), 500);
    });
}

// ===============================
// Init
// ===============================
window.addEventListener("DOMContentLoaded", async () => {
    await fetchData();
    createHearts();
    setupReplay();
    setTimeout(startAnimation, 500);
});

// Debug helper
window.debugStage = (n) => {
    showStage(n);
    if (n === 6) enableInteraction();
};