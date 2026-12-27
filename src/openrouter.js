const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload === "string") return payload;
  const message = payload.error?.message || payload.message || payload.error;
  return typeof message === "string" && message.trim() ? message : fallback;
}

export async function streamOpenRouter({
  apiKey,
  model,
  prompt,
  signal,
  onFirstToken,
  onText,
}) {
  const started = performance.now();
  const response = await fetch(ENDPOINT, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": window.location.origin,
      "X-Title": "AI Model Arena",
    },
    body: JSON.stringify({
      model,
      stream: true,
      max_tokens: 700,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const raw = extractErrorMessage(payload, `OpenRouter returned HTTP ${response.status}`);
    const friendly =
      response.status === 401 || /user not found|invalid api key/i.test(raw)
        ? "Invalid OpenRouter API key."
        : response.status === 402
          ? "This OpenRouter key is out of credits."
          : response.status === 404
            ? `Model not found: ${model}`
            : raw;
    const error = new Error(friendly);
    error.status = response.status;
    throw error;
  }

  if (!response.body) {
    throw new Error("OpenRouter returned an empty stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let usage = null;
  let sawFirst = false;

  const handleData = (raw) => {
    if (!raw || raw === "[DONE]") return;
    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      return;
    }
    if (json.error) {
      throw new Error(extractErrorMessage(json, "The model stream failed."));
    }
    if (json.usage) usage = json.usage;
    const content = json.choices?.[0]?.delta?.content;
    if (typeof content === "string" && content.length) {
      if (!sawFirst) {
        sawFirst = true;
        onFirstToken(performance.now() - started);
      }
      text += content;
      onText(text);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(":")) continue;
      if (!trimmed.startsWith("data:")) continue;
      handleData(trimmed.slice(5).trim());
    }
  }

  const tail = buffer.trim();
  if (tail.startsWith("data:")) handleData(tail.slice(5).trim());

  return {
    text,
    usage,
    latencyMs: performance.now() - started,
    sawFirst,
  };
}
