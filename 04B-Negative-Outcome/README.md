# The Coaching Conversation outcome web object

## Import into Storyline 360

1. Extract the outcome ZIP. On each outcome slide, choose **Insert → Web Object** and select that outcome's folder containing `index.html`. Display it in the slide, load it automatically, and position it at **X 0, Y 0** with a **1280 × 720** size. Each folder holds its own local fonts, poster, and MP4.
2. Use the existing **Text** variable `WebAction` with an empty default. Add three slide triggers on **each outcome slide**. For each use **When variable changes** for `WebAction` and the matching condition below.

| Condition | Action |
| --- | --- |
| `WebAction` equals `OpenCoach` | Show Maria's coaching layer on this slide. |
| `WebAction` equals `RetryConversation` | Jump to the simulation or retry slide, where the project handles resetting and restarting Sofia's session. |
| `WebAction` equals `FinishExperience` | Complete the experience from this outcome slide after the web object displays the conclusion. |

3. Keep the base slide and web object instance loaded while Maria's layer is open. Set the layer to prevent learners from clicking the base layer. On every path that closes Maria's layer, set `WebAction` to an empty string immediately before hiding the layer. This lets the next **Coaching with Maria** click change the variable again. Clear `WebAction` on entry to the outcome slides and on the retry and conclusion destinations after their jump triggers have run.
4. Publish to Web or LMS and test the published player. The imported web object needs same-origin access to a Storyline ancestor exposing `GetPlayer()`. Verify the actual Storyline routes, Maria layer, and simulation reset in the published course.

## Standalone browser testing

Open `index.html` in a browser. If the browser blocks local files, run `python -m http.server 8000` from the extracted full package and open this outcome folder through the server. For standalone testing inside an iframe, use `index.html?mode=test`.

Coaching and Retry log their commands and dispatch a `coaching:web-action` event with `detail = { variable: "WebAction", value: "<command>" }`. **Coaching with Maria** leaves the slide visible and can be selected again. **Retry Conversation** fades to black. **Continue** fades to black and opens the sibling `05-Conclusion` folder in the same web object, including when embedded. Continue does not write a Storyline variable. Use the full package to test this path locally. Reload to replay the outcome. With reduced motion enabled, the entrance and exit skip the animated fades and movement. The muted Sofia video still loops.


## Outcome pill sound timing

Both slides use the approved 2,400 ms entrance, followed by a 100 ms pause. The once-only pill pulse runs from **2,500 to 3,350 ms** on the web object's entrance timeline. It is skipped with reduced motion.

For a Storyline trigger, use a **2.500 s** cue only when the slide timeline and the web object entrance start together. The web object waits for its fonts and poster before starting, so those clocks can differ. For frame-accurate JavaScript synchronization, use the same-origin outcome frame's `document.getAnimations()` to find animation ID `outcome-pill-pulse` while it is scheduled. Once its `ready` promise resolves, the cue is `animation.startTime + animation.effect.getTiming().delay` on that frame's `document.timeline`. With reduced motion, the pulse animation is absent.
