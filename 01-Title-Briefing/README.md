# The Coaching Conversation

## Import into Storyline 360

1. Extract the ZIP. Keep `index.html`, `styles.css`, `app.js`, and `assets/` together in the **The-Coaching-Conversation** folder.
2. In Storyline, set the story size to **1280 × 720** for a full-slide fit. On the opening slide, choose **Insert → Web Object** and browse to the extracted folder containing `index.html`. Select **Display in slide** and **Load web object automatically**. Position the object at **X 0, Y 0** and size it to **1280 × 720**. At other viewport sizes the web object scales uniformly and centers on a black background.
3. Create a **Text** project variable named `WebAction` with an empty default value.
4. On the opening slide, add a trigger with action **Jump to slide**, destination **your simulation slide**, event **When variable changes**, and variable **WebAction**. Add the condition **WebAction is equal to StartConversation**.
5. If learners can revisit the opening slide, set it to **Reset to initial state** when revisiting. Add a trigger on that slide to set `WebAction` to an empty string when its timeline starts so the next handoff changes the variable again.
6. Publish to Web or LMS and test through the published player on a web server. The imported web object needs same-origin access to the Storyline player. After **Start conversation**, the web object runs a five-second cinematic transition, fades to black, and calls `GetPlayer().SetVar("WebAction", "StartConversation")`. The Storyline trigger advances the slide.

## Test in a browser

Open `index.html` directly in a browser. If your browser blocks local files, serve the folder over HTTP, for example with `python -m http.server 8000` from inside the folder, then open `http://localhost:8000/`. For an explicitly standalone test inside another page, use `index.html?mode=test`.

Tab to **Begin experience**, activate it with Enter or Space, then Tab from the briefing heading to **Start conversation**. The loading screen displays **Connecting with Sofia…** and **Preparing your conversation**, the interface fades to black at about five seconds, and the page stays black. In standalone mode the browser console logs the simulated handoff, and the window dispatches a `coaching:web-action` event with `detail = { variable: "WebAction", value: "StartConversation" }`. Reload to test again.
