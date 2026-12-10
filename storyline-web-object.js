"use strict";

window.sendCoachingWebAction = function (command) {
  const message = { type: "TheCoachingConversation.WebAction.v1", command };
  // Commands contain no learner data. The Storyline listener validates the
  // actual sender origin and the URL of the sending iframe before acting.
  let frame = window;
  while (frame !== frame.parent) {
    frame = frame.parent;
    frame.postMessage(message, "*");
  }
};
