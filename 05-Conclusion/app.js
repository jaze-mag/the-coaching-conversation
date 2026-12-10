"use strict";

const BASE_WIDTH = 1280;
const BASE_HEIGHT = 720;
const BLACK_FADE = 800;
const EASING = "ease-out";
const VARIABLE = "WebAction";

const canvas = document.querySelector("#canvas");
const overlay = document.querySelector(".black-overlay");
const footer = document.querySelector(".completion");
const finish = footer.querySelector("button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const testMode = window.parent === window ||
  new URLSearchParams(window.location.search).get("mode") === "test";

let leaving = false;

function scaleCanvas() {
  const scale = Math.min(window.innerWidth / BASE_WIDTH, window.innerHeight / BASE_HEIGHT);
  canvas.style.setProperty("--canvas-scale", scale);
}

function findStorylinePlayer() {
  let host = window;
  while (true) {
    try {
      if (typeof host.GetPlayer === "function") {
        const player = host.GetPlayer();
        if (typeof player?.SetVar === "function") return player;
      }
    } catch {
      // A containing LMS frame can be cross-origin.
    }
    const parent = host.parent;
    if (parent === host) return null;
    host = parent;
  }
}

function sendFinish() {
  const value = "FinishExperience";
  if (testMode) {
    const detail = { variable: VARIABLE, value };
    window.dispatchEvent(new CustomEvent("coaching:web-action", { detail }));
    console.info("[Coaching Conversation] Standalone handoff", detail);
    return;
  }
  try {
    const player = findStorylinePlayer();
    if (!player) {
      window.sendCoachingWebAction(value);
      return;
    }
    player.SetVar(VARIABLE, value);
  } catch (error) {
    console.error("[Coaching Conversation] Storyline handoff failed.", error);
  }
}

function reveal(element, delay, duration) {
  return element.animate(
    [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }],
    { delay, duration, easing: EASING, fill: "backwards" }
  );
}

async function enterConclusion() {
  await Promise.allSettled([
    document.fonts.load("400 25px Inter"),
    document.fonts.load("600 19px Inter"),
    document.fonts.load("700 62px Montserrat")
  ]);
  scaleCanvas();

  if (reducedMotion.matches) {
    overlay.hidden = true;
    canvas.removeAttribute("data-initializing");
  } else {
    const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: BLACK_FADE, easing: EASING, fill: "forwards"
    });
    reveal(document.querySelector(".brand"), 150, 700);
    reveal(document.querySelector("h1"), 300, 800);
    reveal(document.querySelector(".subtitle"), 450, 750);
    document.querySelectorAll(".behaviors li").forEach((card, index) => {
      reveal(card, 550 + index * 100, 750);
    });
    const finishEntrance = reveal(footer, 850, 750);

    canvas.removeAttribute("data-initializing");
    fade.finished.then(() => {
      overlay.hidden = true;
      fade.cancel();
    });
    await finishEntrance.finished;
  }

  footer.inert = false;
}

async function finishExperience() {
  if (leaving || footer.inert) return;
  leaving = true;
  footer.inert = true;
  overlay.hidden = false;
  if (!reducedMotion.matches) {
    const fade = overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: BLACK_FADE, easing: EASING, fill: "backwards"
    });
    await fade.finished;
  }
  sendFinish();
}

window.addEventListener("resize", scaleCanvas);
finish.addEventListener("click", finishExperience);
enterConclusion();
