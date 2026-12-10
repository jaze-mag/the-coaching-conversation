"use strict";

const BASE_WIDTH = 1280;
const BASE_HEIGHT = 720;
const ENTRANCE_BLACK_FADE = 1350;
const EXIT_BLACK_FADE = 600;
const ENTRANCE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
const COACH_DEBOUNCE = 500;
const PILL_PAUSE = 100;
const PILL_DURATION = 850;
const VARIABLE = "WebAction";

const canvas = document.querySelector("#canvas");
const overlay = document.querySelector(".black-overlay");
const video = document.querySelector(".outcome-video");
const actions = document.querySelector(".actions");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const testMode = window.parent === window ||
  new URLSearchParams(window.location.search).get("mode") === "test";

let phase = "entering";
let lastCoachRequest = -Infinity;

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

function sendCommand(value) {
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
    // Storyline clears OpenCoach when Maria's layer closes so it can be sent again.
    if (value === "OpenCoach" && player.GetVar?.(VARIABLE) === value) return;
    player.SetVar(VARIABLE, value);
  } catch (error) {
    console.error("[Coaching Conversation] Storyline handoff failed.", error);
  }
}

function reveal(element, delay, duration, rise = 0, easing = ENTRANCE_EASING) {
  const frames = rise
    ? [{ opacity: 0, transform: `translateY(${rise}px)` }, { opacity: 1, transform: "translateY(0)" }]
    : [{ opacity: 0 }, { opacity: 1 }];
  return element.animate(frames, { delay, duration, easing, fill: "backwards" });
}

function schedulePillPulse(entrance) {
  const pill = document.querySelector(".outcome-status");
  const color = getComputedStyle(pill).backgroundColor;
  const easing = "ease-in-out";
  pill.animate([
    { transform: "scale(1)", boxShadow: "0 0 0 transparent", easing },
    { transform: "scale(1.08)", boxShadow: `0 0 14px color-mix(in srgb, ${color} 42%, transparent)`, easing },
    { transform: "scale(1)", boxShadow: "0 0 0 transparent" }
  ], {
    id: "outcome-pill-pulse",
    delay: entrance.effect.getComputedTiming().endTime + PILL_PAUSE,
    duration: PILL_DURATION
  });
}

async function enterOutcome() {
  const poster = new Image();
  poster.src = video.poster;
  await Promise.allSettled([
    document.fonts.load("400 24px Inter"),
    document.fonts.load("600 18px Inter"),
    document.fonts.load("700 40px Montserrat"),
    poster.decode()
  ]);
  scaleCanvas();
  if (reducedMotion.matches) {
    overlay.hidden = true;
    canvas.removeAttribute("data-initializing");
  } else {
    const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: ENTRANCE_BLACK_FADE, easing: ENTRANCE_EASING, fill: "forwards"
    });
    reveal(video, 350, 1400);
    reveal(document.querySelector(".intro"), 600, 1200, 6);
    reveal(document.querySelector(".outcome-card"), 900, 1200, 6);
    const footer = reveal(document.querySelector(".outcome-footer"), 1200, 1200, 6);
    schedulePillPulse(footer);
    canvas.removeAttribute("data-initializing");
    fade.finished.then(() => {
      overlay.hidden = true;
      fade.cancel();
    });
    await footer.finished;
  }
  phase = "ready";
  actions.inert = false;
}

async function handleAction(event) {
  const button = event.target.closest("button[data-command]");
  if (!button || phase !== "ready") return;

  const command = button.dataset.command;
  if (command === "OpenCoach") {
    const now = performance.now();
    if (now - lastCoachRequest < COACH_DEBOUNCE) return;
    lastCoachRequest = now;
    sendCommand(command);
    return;
  }

  phase = "leaving";
  actions.inert = true;
  overlay.hidden = false;
  if (!reducedMotion.matches) {
    const fade = reveal(overlay, 0, EXIT_BLACK_FADE, 0, "ease-out");
    await fade.finished;
  }
  video.pause();
  if (command === "Continue") {
    const conclusion = new URL("../05-Conclusion/index.html", window.location.href);
    if (testMode) conclusion.searchParams.set("mode", "test");
    window.location.assign(conclusion);
    return;
  }
  sendCommand(command);
}

window.addEventListener("resize", scaleCanvas);
actions.addEventListener("click", handleAction);
enterOutcome();
