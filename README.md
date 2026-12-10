# The Coaching Conversation

Deploy the contents of this repository from the root of the `gh-pages` branch in GitHub Pages. Keep the repository name and these folders stable when updating files.

| Storyline web object | Path relative to the GitHub Pages project root |
| --- | --- |
| Title & Briefing | `01-Title-Briefing/index.html` |
| Positive Outcome | `04A-Positive-Outcome/index.html` |
| Negative Outcome | `04B-Negative-Outcome/index.html` |
| Conclusion | `05-Conclusion/index.html` |

## One-time Storyline setup

1. Insert the four published HTTPS URLs as embedded web objects on the corresponding slides. Use the existing 1280 × 720 layout.
2. In Storyline, create or reuse the text variable `WebAction` with a blank default. On each web-object slide, paste the entire contents of `storyline-receiver.js` into an **Execute JavaScript** trigger that runs when the slide timeline starts. It installs a listener once per Storyline window and accepts only the project’s GitHub Pages origin, expected iframe paths, and commands allowed for each slide.
3. Keep the **When WebAction changes** triggers below. Replace any previously pasted receiver script on all web-object slides with the current version. Add the `FinishExperience` completion trigger to both outcome slides because the conclusion opens inside the existing outcome web object. Keep it on any slide that embeds Conclusion directly.
4. **Continue** opens the conclusion within the existing web object. No Continue variable trigger or separate native conclusion slide is required. The new navigation is served by GitHub Pages. Republish Storyline once to pick up the receiver and Finish trigger changes.

| Value | Storyline trigger |
| --- | --- |
| `StartConversation` | Jump to the simulation slide. |
| `OpenCoach` | Open Maria’s coaching layer on the outcome slide. Keep the outcome web object loaded. Clear `WebAction` before closing Maria so it can reopen. |
| `RetryConversation` | Jump to the simulation retry entry point. |
| `FinishExperience` | Run the project’s completion action. |

Clear `WebAction` on entry to destinations after jumps, so repeat commands produce a value change. Publish Storyline once with the URLs and receiver. Future GitHub Pages visual updates can use the same URLs without republishing Storyline. Check the published course in the actual LMS to confirm iframe embedding and command routing.
