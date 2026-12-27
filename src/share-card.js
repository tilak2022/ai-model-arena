function wrapText(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderShareCard(result) {
  const canvas = document.createElement("canvas");
  const width = 1400;
  const height = 900;
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#05060b";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(124, 240, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(180, 40, 20, 180, 40, 420);
  glow.addColorStop(0, "rgba(61, 255, 176, 0.16)");
  glow.addColorStop(1, "rgba(5, 6, 11, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#7cf0ff";
  ctx.font = "600 18px Outfit, sans-serif";
  ctx.fillText("AI MODEL ARENA", 56, 58);
  ctx.fillStyle = "#8b93a7";
  ctx.font = "500 16px Outfit, sans-serif";
  ctx.fillText(result.modeLabel, 250, 58);

  ctx.fillStyle = "#f4f7ff";
  ctx.font = "700 36px Outfit, sans-serif";
  ctx.fillText("Same prompt. Four frontier models.", 56, 108);

  roundRect(ctx, 56, 132, 1288, 132, 16);
  ctx.fillStyle = "rgba(16, 19, 31, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.stroke();

  ctx.fillStyle = "#8b93a7";
  ctx.font = "500 14px IBM Plex Mono, monospace";
  ctx.fillText("PROMPT", 80, 160);
  ctx.fillStyle = "#e8edf7";
  ctx.font = "500 22px Outfit, sans-serif";
  const promptLines = wrapText(ctx, result.prompt, 1230).slice(0, 3);
  promptLines.forEach((line, i) => ctx.fillText(line, 80, 192 + i * 28));

  const cols = result.rows;
  const tableTop = 292;
  const colW = 310;
  cols.forEach((row, i) => {
    const x = 56 + i * (colW + 16);
    roundRect(ctx, x, tableTop, colW, 430, 18);
    ctx.fillStyle = "#10131f";
    ctx.fill();
    ctx.strokeStyle = row.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = row.accent;
    ctx.font = "700 24px Outfit, sans-serif";
    ctx.fillText(row.name, x + 22, tableTop + 42);
    ctx.fillStyle = "#8b93a7";
    ctx.font = "500 13px IBM Plex Mono, monospace";
    ctx.fillText(row.subtitle, x + 22, tableTop + 66);

    const metrics = [
      ["TTFT", row.ttft],
      ["LATENCY", row.latency],
      ["TOK/S", row.tps],
      ["TOKENS", row.tokens],
    ];
    metrics.forEach((metric, idx) => {
      const y = tableTop + 108 + idx * 58;
      ctx.fillStyle = "#8b93a7";
      ctx.font = "500 12px IBM Plex Mono, monospace";
      ctx.fillText(metric[0], x + 22, y);
      ctx.fillStyle = "#f4f7ff";
      ctx.font = "600 22px IBM Plex Mono, monospace";
      ctx.fillText(metric[1], x + 22, y + 26);
    });

    if (row.winner) {
      roundRect(ctx, x + 22, tableTop + 372, 150, 34, 17);
      ctx.fillStyle = row.accent;
      ctx.fill();
      ctx.fillStyle = "#05060b";
      ctx.font = "700 14px Outfit, sans-serif";
      ctx.fillText("WINNER", x + 58, tableTop + 394);
    }
  });

  if (result.winnerName) {
    roundRect(ctx, 56, 746, 420, 52, 26);
    ctx.fillStyle = "rgba(201, 166, 255, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "#c9a6ff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#f4f7ff";
    ctx.font = "700 20px Outfit, sans-serif";
    ctx.fillText(`Winner · ${result.winnerName}`, 80, 779);
  }

  ctx.fillStyle = "#8b93a7";
  ctx.font = "500 16px Outfit, sans-serif";
  ctx.fillText("@TlxkVoid AI Model Arena", 56, 850);
  ctx.fillText("x.com/TlxkVoid", 1120, 850);

  return canvas;
}

export async function downloadShareCard(result) {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Canvas falls back to system fonts if webfonts are unavailable.
    }
  }
  const canvas = renderShareCard(result);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not render the PNG card."));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "tlxkvoid-ai-model-arena.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve({ width: canvas.width, height: canvas.height, bytes: blob.size });
    }, "image/png");
  });
}
