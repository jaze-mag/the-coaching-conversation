// Paste this entire file into a Storyline Execute JavaScript trigger.
(() => {
  const installed = "__theCoachingConversationWebActionV1";
  if (window[installed]) return;
  window[installed] = true;

  const pages = new URL("https://jaze-mag.github.io/the-coaching-conversation/");
  const commands = new Map([
    ["01-Title-Briefing", new Set(["StartConversation"])],
    ["04A-Positive-Outcome", new Set(["OpenCoach", "RetryConversation", "FinishExperience"])],
    ["04B-Negative-Outcome", new Set(["OpenCoach", "RetryConversation", "FinishExperience"])],
    ["05-Conclusion", new Set(["FinishExperience"])]
  ]);

  function allowsCommand(doc, source, command) {
    for (const iframe of doc.querySelectorAll("iframe")) {
      if (iframe.contentWindow === source) {
        const src = new URL(iframe.src, doc.baseURI);
        if (src.origin !== pages.origin || !src.pathname.startsWith(pages.pathname)) return false;
        const path = src.pathname.slice(pages.pathname.length);
        const match = /^([^/]+)\/(?:index\.html)?$/.exec(path);
        return Boolean(match && commands.get(match[1])?.has(command));
      }
      if (iframe.contentDocument && allowsCommand(iframe.contentDocument, source, command)) return true;
    }
    return false;
  }

  window.addEventListener("message", event => {
    const data = event.data;
    if (event.origin !== pages.origin ||
        data?.type !== "TheCoachingConversation.WebAction.v1" ||
        typeof data.command !== "string" ||
        !allowsCommand(document, event.source, data.command)) return;
    const player = GetPlayer();
    if (typeof player?.SetVar !== "function") return;
    if (player.GetVar?.("WebAction") === data.command) return;
    player.SetVar("WebAction", data.command);
  });
})();
