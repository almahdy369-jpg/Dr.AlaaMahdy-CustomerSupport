(() => {
  const config = window.DEMO_CONFIG || {};
  const form = document.getElementById("messageForm");
  if (!form) return;

  const input = document.getElementById("messageInput");
  const sendButton = document.getElementById("sendButton");
  const messages = document.getElementById("chatMessages");
  const connectionState = document.getElementById("connectionState");
  const connectionText = document.getElementById("connectionText");
  const indicator = document.getElementById("executionIndicator");
  const empty = document.getElementById("executionEmpty");
  const data = document.getElementById("executionData");
  const startedAt = () => performance.now();

  const setConnection = (kind, message) => {
    connectionState.className = "connection-state" + (kind ? " " + kind : "");
    connectionText.textContent = message;
  };

  if (config.webhookUrl) {
    setConnection("", "Endpoint configured · ready to send a test message.");
  } else {
    setConnection("error", "Live endpoint is not configured. The demo will be available after n8n setup.");
    sendButton.disabled = true;
    input.disabled = true;
    input.placeholder = "Live endpoint setup is pending…";
  }

  function addMessage(text, role, timeLabel) {
    const item = document.createElement("div");
    item.className = "chat-message " + (role === "user" ? "user-message" : "assistant-message");
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    const time = document.createElement("time");
    time.textContent = timeLabel || new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
    item.append(paragraph, time);
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  }

  function setBusy(busy) {
    sendButton.disabled = busy || !config.webhookUrl;
    input.disabled = busy || !config.webhookUrl;
    indicator.textContent = busy ? "RUNNING" : "IDLE";
    indicator.className = "execution-indicator" + (busy ? " running" : "");
  }

  function showResult(result, elapsed) {
    empty.hidden = true;
    data.hidden = false;
    document.getElementById("resultStatus").textContent = result.status || "Completed";
    document.getElementById("resultCategory").textContent = result.category || result.intent || "Not provided";
    document.getElementById("resultHandoff").textContent =
      result.handoff === true || result.human_handoff === true ? "Required" :
      result.handoff === false || result.human_handoff === false ? "Not required" : "Not provided";
    document.getElementById("resultTime").textContent =
      typeof result.processingTimeMs === "number" ? result.processingTimeMs + " ms" : Math.round(elapsed) + " ms (client)";
    document.getElementById("resultResponse").textContent =
      result.reply || result.response || result.message || "The workflow completed but did not return a response field.";
    indicator.textContent = "SUCCESS";
    indicator.className = "execution-indicator success";
  }

  function showFailure(message) {
    indicator.textContent = "FAILED";
    indicator.className = "execution-indicator failed";
    addMessage(message, "assistant");
    setConnection("error", "The request could not be completed. Check the n8n endpoint and try again.");
  }

  async function sendMessage(text) {
    const message = text.trim();
    if (!message || !config.webhookUrl || message.length > 500) return;

    addMessage(message, "user");
    input.value = "";
    setBusy(true);
    setConnection("", "Sending message to the live n8n workflow…");
    const start = startedAt();

    try {
      const response = await fetch(config.webhookUrl, {
        method: "POST",
        headers: {"Content-Type": "text/plain;charset=UTF-8"},
        body: JSON.stringify({
          message,
          channel: "website_demo",
          sessionId: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
          source: "github_pages_demo"
        })
      });

      const elapsed = startedAt() - start;
      const raw = await response.text();
      let result;
      try { result = raw ? JSON.parse(raw) : {}; }
      catch { result = {response: raw}; }

      if (!response.ok) {
        throw new Error(result.message || result.error || ("HTTP " + response.status));
      }

      const reply = result.reply || result.response || result.message;
      if (typeof reply === "string" && reply.trim()) addMessage(reply, "assistant");
      else addMessage("The workflow completed successfully. See the returned execution details.", "assistant");

      showResult(result, elapsed);
      setConnection("ready", "Live workflow responded successfully.");
    } catch (error) {
      showFailure("Sorry, the live workflow could not respond: " + (error.message || "Unknown error"));
    } finally {
      setBusy(false);
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(input.value);
  });

  document.querySelectorAll("[data-message]").forEach(button => {
    button.addEventListener("click", () => sendMessage(button.dataset.message || ""));
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
})();
