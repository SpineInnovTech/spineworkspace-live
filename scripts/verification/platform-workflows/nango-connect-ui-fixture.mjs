// Replaces only the browser SDK in a disposable test build. Events are hints;
// authorization must still be read separately through the actual Console BFF.
export default class NangoFixture {
  openConnectUI(options) {
    if (!options.detectClosedAuthWindow || options.sessionToken !== "synthetic-connect-session")
      throw new Error("Unexpected fixture Connect contract");
    const panel = document.createElement("section");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Fixture provider authorization");
    panel.style.cssText =
      "position:fixed;right:20px;top:20px;z-index:9999;padding:24px;background:white;color:black;border:2px solid black";
    const title = document.createElement("h2");
    title.textContent = "Fixture provider authorization";
    panel.append(title);
    const close = () => panel.remove();
    for (const [name, type] of [
      ["Fixture close window", "close"],
      ["Fixture finish sign-in", "connect"],
      ["Fixture report error", "error"],
    ]) {
      const button = document.createElement("button");
      button.textContent = name;
      button.onclick = () => {
        if (type !== "error") close();
        void options.onEvent({ type });
      };
      panel.append(button);
    }
    document.body.append(panel);
    window.__spineNangoFixture = {
      emit: (type) => options.onEvent({ type }),
      isOpen: () => panel.isConnected,
    };
    return { close };
  }
}
