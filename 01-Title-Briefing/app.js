"use strict";

const BASE_WIDTH = 1280;
const BASE_HEIGHT = 720;
const SCREEN_ENTRANCE = 800;
const LOADING_ENTRANCE = 400;
const LOADING_TOTAL = 5000;
const LOADING_FADE = 800;
const LOADING_FADE_START = LOADING_TOTAL - LOADING_FADE;
const LOADING_MOTION = LOADING_FADE_START - LOADING_ENTRANCE;
const COMMAND = "StartConversation";
const VARIABLE = "WebAction";

const canvas = document.querySelector("#canvas");
const title = document.querySelector("#title-screen");
const briefing = document.querySelector("#briefing-screen");
const briefingContent = document.querySelector(".briefing-content");
const loading = document.querySelector("#loading-screen");
const ring = loading.querySelector(".loading-ring");
const camera = loading.querySelector(".camera-icon");
const progress = loading.querySelector(".loading-progress-fill");
const status = document.querySelector("#status");
const begin = document.querySelector("#begin");
const start = document.querySelector("#start");
const briefingHeading = document.querySelector("#briefing-heading");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const testMode = window.parent === window ||
  new URLSearchParams(window.location.search).get("mode") === "test";

const briefingArtworkReady = Promise.allSettled(
  Array.from(briefing.querySelectorAll("img"), img => img.decode())
);

let screen = "initializing";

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
      // An ancestor can be cross-origin in an LMS wrapper.
    }
    const parent = host.parent;
    if (parent === host) return null;
    host = parent;
  }
}

function sendCommand() {
  if (testMode) {
    const detail = { variable: VARIABLE, value: COMMAND };
    window.dispatchEvent(new CustomEvent("coaching:web-action", { detail }));
    console.info("[Coaching Conversation] Standalone handoff", detail);
    return;
  }

  try {
    const player = findStorylinePlayer();
    if (!player) {
      window.sendCoachingWebAction(COMMAND);
      return;
    }
    player.SetVar(VARIABLE, COMMAND);
  } catch (error) {
    console.error("[Coaching Conversation] Storyline handoff failed.", error);
  }
}

async function showBriefing() {
  if (screen !== "title") return;
  screen = "briefing";
  await briefingArtworkReady;
  briefing.hidden = false;
  briefing.inert = false;
  briefingHeading.focus({ preventScroll: true });
  title.inert = true;

  if (!reducedMotion.matches) {
    const options = { duration: SCREEN_ENTRANCE, easing: "ease-in-out" };
    const entrance = briefing.animate([{ opacity: 0 }, { opacity: 1 }], options);
    briefingContent.animate(
      [{ transform: "translateY(5px)" }, { transform: "translateY(0)" }],
      options
    );
    await entrance.finished;
  }
  title.hidden = true;
}

async function startConversation() {
  if (screen !== "briefing") return;
  screen = "loading";
  briefing.inert = true;
  loading.hidden = false;
  status.textContent = "Connecting with Sofia… Preparing your conversation";

  const motion = !reducedMotion.matches;
  const animations = [];
  if (motion) {
    const entrance = loading.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: LOADING_ENTRANCE, easing: "ease-in-out" }
    );
    entrance.finished.then(() => { briefing.hidden = true; });
    animations.push(
      ring.animate(
        [{ transform: "rotate(0turn)" }, { transform: "rotate(3turn)" }],
        { delay: LOADING_ENTRANCE, duration: LOADING_MOTION, fill: "forwards" }
      ),
      camera.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.045)" }, { transform: "scale(1)" }],
        { delay: LOADING_ENTRANCE, duration: LOADING_MOTION / 3, iterations: 3, easing: "ease-in-out" }
      ),
      progress.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { delay: LOADING_ENTRANCE, duration: LOADING_MOTION, fill: "forwards" }
      )
    );
  } else {
    briefing.hidden = true;
  }

  // The fade and handoff share one timeline, including the reduced-motion hold.
  const end = canvas.animate(
    [{ opacity: 1 }, { opacity: 1, offset: LOADING_FADE_START / LOADING_TOTAL, easing: "ease-in-out" },
      { opacity: motion ? 0 : 1 }],
    { duration: LOADING_TOTAL, fill: "forwards" }
  );
  await end.finished;

  canvas.style.opacity = "0";
  end.cancel();
  loading.hidden = true;
  status.textContent = "";
  animations.forEach(animation => animation.cancel());
  screen = "black";
  sendCommand();
}

async function revealTitle() {
  // Wait for the title's actual fonts and artwork before its first visible paint.
  const fonts = [
    document.fonts.load("400 27px Inter"),
    document.fonts.load("600 22px Inter"),
    document.fonts.load("700 65px Montserrat")
  ];
  const artwork = Array.from(title.querySelectorAll("img"), img => img.decode());
  await Promise.allSettled([...fonts, ...artwork]);
  scaleCanvas();
  const entrance = reducedMotion.matches ? null : title.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: SCREEN_ENTRANCE, easing: "ease-in-out", fill: "backwards" }
  );
  canvas.removeAttribute("data-initializing");
  if (entrance) await entrance.finished;
  screen = "title";
  title.inert = false;
}

window.addEventListener("resize", scaleCanvas);
begin.addEventListener("click", showBriefing);
start.addEventListener("click", startConversation);
revealTitle();
