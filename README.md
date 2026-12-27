# AI Model Arena

A dark-neon prompt arena by [@TlxkVoid](https://x.com/TlxkVoid). Race GPT, Claude, Gemini, and Grok on the same prompt with TTFT, latency, tokens/sec, and token counts.

## Modes

- **Demo Battles** run immediately with no API key. Six preloaded prompts replay as a labeled Demo Benchmark.
- **Live Mode (BYOK)** stores your OpenRouter key in `localStorage` and streams `https://openrouter.ai/api/v1/chat/completions` from the browser.

Blind Mode hides model identities until you vote. Download a PNG comparison card or share the result on X.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

`vite.config.js` sets `base: './'` so the static build can also be exported to GitHub Pages.

Follow new model drops on the [Daily AI Release Tracker](https://tilak2022.github.io/ai-release-tracker/).
