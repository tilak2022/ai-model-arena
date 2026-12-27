export const MODELS = [
  {
    id: "gpt",
    name: "GPT",
    demoLabel: "GPT-6.2 Sol",
    accent: "#3dffb0",
    defaultModelId: "~openai/gpt-sol-latest",
  },
  {
    id: "claude",
    name: "Claude",
    demoLabel: "Claude Sonnet 5.6",
    accent: "#ff8f5a",
    defaultModelId: "anthropic/claude-sonnet-5.6",
  },
  {
    id: "gemini",
    name: "Gemini",
    demoLabel: "Gemini 4 Neon",
    accent: "#5ec8ff",
    defaultModelId: "~google/gemini-neon-latest",
  },
  {
    id: "grok",
    name: "Grok",
    demoLabel: "Grok 4.7",
    accent: "#c9a6ff",
    defaultModelId: "~x-ai/grok-latest",
  },
];

export const BATTLES = [
  {
    id: "snake",
    title: "Single-file game",
    prompt:
      "Write one self-contained HTML file for a neon Snake game: arrow-key controls, score, increasing speed, and a restart button. Keep it under 80 lines.",
    runs: {
      gpt: {
        ttftMs: 420,
        tokensPerSec: 78,
        text: `Here is a compact single-file build. The canvas owns the loop, arrows steer, and speed climbs every five apples.

<!doctype html>
<html><body style="margin:0;background:#05060b;color:#d7ffe9;font:14px monospace">
<canvas id="c" width="320" height="320"></canvas>
<p>Score <b id="s">0</b> <button id="r">Restart</button></p>
<script>
const el = (id) => document.getElementById(id);
const ctx = el("c").getContext("2d");
let snake, dir, food, score, tick, alive;
function reset(){ snake=[{x:8,y:8}]; dir={x:1,y:0}; score=0; alive=true; el("s").textContent="0"; place(); loop(140); }
function place(){ food={x:Math.random()*16|0,y:Math.random()*16|0}; }
function loop(ms){ clearInterval(tick); tick=setInterval(step, ms); }
function step(){
  if(!alive) return;
  const n={x:snake[0].x+dir.x, y:snake[0].y+dir.y};
  if(n.x<0||n.y<0||n.x>15||n.y>15||snake.some(p=>p.x===n.x&&p.y===n.y)){ alive=false; return; }
  snake.unshift(n);
  if(n.x===food.x&&n.y===food.y){ score++; el("s").textContent=score; place(); if(score%5===0) loop(Math.max(60,140-score*6)); }
  else snake.pop();
  ctx.fillStyle="#05060b"; ctx.fillRect(0,0,320,320);
  ctx.fillStyle="#3dffb0"; snake.forEach(p=>ctx.fillRect(p.x*20,p.y*20,18,18));
  ctx.fillStyle="#ff8f5a"; ctx.fillRect(food.x*20,food.y*20,18,18);
}
onkeydown=e=>{ const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]; if(m) dir={x:m[0],y:m[1]}; };
el("r").onclick=reset; reset();
</script></body></html>

The restart button rebuilds state instead of reloading the page, so the neon loop stays in one file.`,
      },
      claude: {
        ttftMs: 610,
        tokensPerSec: 64,
        text: `A readable version is easier to screenshot and tweak. I kept the rules explicit: the snake cannot reverse into itself, food never spawns on the body, and the tick shortens as the score rises.

Structure:
1. A 16×16 board drawn on canvas.
2. Direction queued from arrow keys so a fast double-tap cannot reverse in one frame.
3. Collision against walls and the body ends the run and paints GAME OVER.
4. Restart clears score, snake, and interval.

Core loop sketch:
- next = head + direction
- if next hits wall or body, stop
- unshift next; if food, score++ and maybe speed up; else pop tail
- redraw with a dark field, mint snake, coral apple

I would not minify this into unreadable one-liners. For a teaching toy, named functions beat a clever blob, and 70 lines is still a single file you can drop into a gist.`,
      },
      gemini: {
        ttftMs: 280,
        tokensPerSec: 96,
        text: `Minimal spec, one file, no assets.

- Grid 16×16, cell 20px, requestAnimationFrame optional; setInterval is enough.
- State: snake[], dir, food, score, ms.
- Input: Arrow keys only; ignore reverse.
- Eat: grow, score++, every 5 points ms = max(55, ms-12).
- Die: wall or self; overlay "Press Restart".
- Restart button resets all state.

Palette: background #05060b, snake #5ec8ff, food #ff8f5a, text #e8edf7.

This stays under 80 lines if drawing, input, and reset stay in small functions. I would ship that, not a framework.`,
      },
      grok: {
        ttftMs: 350,
        tokensPerSec: 88,
        text: `Neon snake, one file, no ceremony.

Canvas, 16x16, arrows, score, restart. Speed ramps. If you hit yourself, you lose. That's the whole game.

I'd keep the code boring on purpose: one step() function, one draw() function, one reset(). Fancy particle trails can wait until the snake actually turns when you mash keys.

Also: prevent the page from scrolling on arrow keys, or your "game" becomes a website. Tiny detail, huge difference when someone screen-records the race.`,
      },
    },
  },
  {
    id: "tunnel",
    title: "Quantum tunneling",
    prompt:
      "Explain quantum tunneling to a curious 12-year-old. Keep the real idea intact: the wavefunction, the barrier, and why a particle can appear on the other side.",
    runs: {
      gpt: {
        ttftMs: 390,
        tokensPerSec: 74,
        text: `Imagine a skateboarder rolling toward a hill. In everyday physics, if the rider is too slow, they stop and roll back. Quantum particles are not tiny skateboards. They are described by a wavefunction: a cloud of probability that says where the particle might be found.

A barrier is a region the particle classically should not enter. The wavefunction does not slam into a wall and vanish. It leaks into the barrier and comes out weaker on the far side. That leftover amplitude means there is a real chance of detecting the particle beyond the hill, even though it never had enough energy to climb over.

The particle does not borrow energy and cheat. The wave simply has tails. Thinner or lower barriers leak more. That is why tunnel diodes, scanning tunneling microscopes, and fusion in the Sun all depend on this leak.`,
      },
      claude: {
        ttftMs: 540,
        tokensPerSec: 61,
        text: `Think of a ripple in a pond hitting a wall with a tiny gap. Most of the ripple reflects, but a faint ripple can appear on the other side. A quantum particle is described by that kind of ripple: the wavefunction.

The wavefunction is not the particle itself. Its intensity tells you the chance of finding the particle in a place. When the wave meets a barrier, part of it reflects and part of it decays inside the forbidden region. If the barrier is not infinitely thick, a little wave remains outside.

When you finally look, you find a whole particle on one side or the other. You never catch a half-particle in the wall. Tunneling is the name for those surprising finds on the far side. It is rare for thick walls and common for thin ones, which is why atoms in the Sun can fuse even when a classical collision should bounce apart.`,
      },
      gemini: {
        ttftMs: 250,
        tokensPerSec: 102,
        text: `Classical picture: not enough energy, no crossing.
Quantum picture: the particle is a wavefunction, a probability wave.

At a barrier:
1. Most of the wave reflects.
2. Inside the barrier the wave shrinks exponentially. It does not drop to zero at the wall.
3. A smaller wave continues on the far side.

Detection still finds one particle. The leftover far-side amplitude is the tunneling probability. Lower or thinner barriers raise that probability. Scanning tunneling microscopes read that leak as current.`,
      },
      grok: {
        ttftMs: 330,
        tokensPerSec: 90,
        text: `A kid version that still tells the truth:

The particle is not a marble. It is a wave of maybe. Walls do not delete that wave. They squash it. If the wall is thin enough, a little maybe survives on the other side, and sometimes the particle is just... there.

Nobody watched it climb. Nobody watched it dig. The wave leaked. That leak is tunneling. It is why the Sun can fuse hydrogen, and why your microscope can feel atoms by catching electrons that had no classical right to jump the gap.`,
      },
    },
  },
  {
    id: "boxes",
    title: "Logic riddle",
    prompt:
      "Three boxes are labeled APPLES, ORANGES, and APPLES & ORANGES. Every label is wrong. You may draw one fruit from one box. How do you correctly label all three? Explain the logic.",
    runs: {
      gpt: {
        ttftMs: 360,
        tokensPerSec: 80,
        text: `Draw from the box labeled APPLES & ORANGES. Because every label is wrong, that box cannot be mixed. It is either all apples or all oranges.

Suppose you draw an apple. Then that box is APPLES. The box labeled ORANGES cannot be oranges, and it cannot be apples (that label is now taken), so it must be APPLES & ORANGES. The remaining box, labeled APPLES, is ORANGES.

If the first draw is an orange, mirror the same steps. One draw is enough because the false mixed label is the only box whose contents are forced.`,
      },
      claude: {
        ttftMs: 500,
        tokensPerSec: 66,
        text: `Start with the mixed label, because it is the only label that cannot be mixed.

The APPLES & ORANGES box is lying, so it holds only one fruit. Draw once. If you get an apple, that box is APPLES. The box labeled ORANGES cannot be oranges, and it cannot be apples either, because that identity is already taken. So the ORANGES label is hiding the mixed box. The last box, labeled APPLES, must be oranges.

The same chain works if the first fruit is an orange. The trick is choosing the one box whose false label collapses the other two.`,
      },
      gemini: {
        ttftMs: 240,
        tokensPerSec: 108,
        text: `All labels are false.

Pick APPLES & ORANGES.
- Draw apple → that box = APPLES.
- Remaining: label APPLES ≠ apples, label ORANGES ≠ oranges.
- Label ORANGES cannot be apples, so it is mixed.
- Last box = ORANGES.

If the draw is orange, swap apples/oranges in the same proof. One sample fixes the pure box; the two false pure labels then force the rest.`,
      },
      grok: {
        ttftMs: 310,
        tokensPerSec: 92,
        text: `Ignore the honest-looking labels. They are all lies.

Open the box that claims to be mixed. It cannot be mixed, so whatever you pull out is the whole truth of that box. Apple? Then that box is apples. The box that says oranges cannot be oranges and cannot be apples, so it is mixed. Last box is oranges.

One draw. Three labels. The mixed sticker is the useful lie.`,
      },
    },
  },
  {
    id: "startup",
    title: "Startup critique",
    prompt:
      "Critique this startup: an AI meeting-notes app that records every call, writes the summary, and assigns action items. Cover the wedge, the buyer, and the failure mode most likely to kill it.",
    runs: {
      gpt: {
        ttftMs: 450,
        tokensPerSec: 72,
        text: `Wedge: sell to a team that already lives in Zoom and Slack and hates writing recaps. The first product should be a bot that joins, produces a decision log, and drops tasks into the tracker they already use. Accuracy on names and owners matters more than poetic summaries.

Buyer: the economic buyer is usually a sales, CS, or recruiting lead, not "everyone who takes meetings." Those teams feel the cost of missed follow-ups in pipeline and churn.

Kill shot: consent and recording law. If the bot joins without clear notice, one customer incident becomes a procurement freeze. Close second: summaries that invent action items. A wrong owner is worse than no notes. Win a narrow workflow, prove the notes are trusted, then expand.`,
      },
      claude: {
        ttftMs: 580,
        tokensPerSec: 60,
        text: `The idea is familiar, which is the first problem. Otter, Fireflies, Gong, and the meeting tools inside Zoom already occupy the shelf. A new entrant needs a wedge sharper than "AI notes."

A plausible wedge is a vertical: recruiting screens or customer-success QBRs, where the action items have a known shape and a known system of record. The buyer is the manager who is measured on follow-through, and who can approve a team plan without a six-month security review... though security will still arrive.

The failure mode most likely to kill it is trust under ambiguity. If the model assigns the wrong owner, or records a meeting a participant did not agree to capture, the team turns the bot off and does not come back. Distribution is hard; silent errors are fatal.`,
      },
      gemini: {
        ttftMs: 270,
        tokensPerSec: 98,
        text: `Wedge: not "all meetings." Pick one repeated meeting with a checklist, such as sales discovery or incident review, and write into the CRM or ticket the team already opens.

Buyer: team lead with a quota or SLA, plus IT for recording policy. Individual users will try it; managers pay if follow-ups rise.

Kill risk: compliance plus hallucination. Unannounced recording blocks enterprise deals. Invented action items destroy habit. If the notes cannot be trusted in week one, there is no week four.`,
      },
      grok: {
        ttftMs: 340,
        tokensPerSec: 86,
        text: `Everyone wants meeting notes. Almost nobody wants another bot in the call.

Wedge: be the tool that writes the follow-up email and the CRM update, not a prettier transcript. Buyer: a sales manager who already pays for Gong-like tooling and still chases reps for next steps.

What kills it: the first time it records a sensitive call, or assigns "send the contract" to the wrong person. Notes are a commodity. Trust and workflow are the product. If you cannot name the buyer and the system of record, you have a demo, not a company.`,
      },
    },
  },
  {
    id: "jsbug",
    title: "Debug tricky JS",
    prompt:
      "This function should return items in request order, but it often returns [] or a partial list. Find the bug, explain why, and give a correct version.\n\nasync function loadAll(ids) {\n  const out = [];\n  ids.forEach(async (id) => {\n    const item = await fetchItem(id);\n    out.push(item);\n  });\n  return out;\n}",
    runs: {
      gpt: {
        ttftMs: 400,
        tokensPerSec: 76,
        text: `forEach does not wait for async callbacks. loadAll starts every fetchItem call, then immediately returns the still-empty array. Later pushes happen after the caller already received [].

Correct version:

async function loadAll(ids) {
  return Promise.all(ids.map((id) => fetchItem(id)));
}

Promise.all preserves input order even if later requests finish first. If you need sequential loading, use a for...of loop with await. Do not use forEach for async work you intend to collect.`,
      },
      claude: {
        ttftMs: 560,
        tokensPerSec: 63,
        text: `The bug is the mismatch between forEach and async. forEach ignores the promises returned by its callback. The outer function therefore resolves before any await finishes, which is why you often see [] and sometimes a partial list if you log later.

A correct parallel version:

async function loadAll(ids) {
  const tasks = ids.map(async (id) => fetchItem(id));
  return Promise.all(tasks);
}

If fetchItem must run one at a time:

async function loadAll(ids) {
  const out = [];
  for (const id of ids) out.push(await fetchItem(id));
  return out;
}

The first keeps order and concurrency. The second keeps order and sequence. Both actually wait.`,
      },
      gemini: {
        ttftMs: 230,
        tokensPerSec: 110,
        text: `Cause: Array.forEach is sync. async callbacks return promises that nobody awaits. return out runs immediately.

Fix, ordered parallel:

async function loadAll(ids) {
  return Promise.all(ids.map((id) => fetchItem(id)));
}

Fix, ordered serial:

async function loadAll(ids) {
  const out = [];
  for (const id of ids) out.push(await fetchItem(id));
  return out;
}

Do not push from un-awaited callbacks if the caller needs the list.`,
      },
      grok: {
        ttftMs: 300,
        tokensPerSec: 94,
        text: `forEach fired the async functions and walked away. The return happened while the fetches were still in the air. That is why you get []: the array is honest, just early.

Use Promise.all(ids.map(fetchItem)) if you want them all at once, still in order. Use for...of if you want them one by one. Never ask forEach to wait. It will not.`,
      },
    },
  },
  {
    id: "story",
    title: "Micro-story",
    prompt: "Write a 90-word micro-story that begins: The last lighthouse on Earth received a reply.",
    runs: {
      gpt: {
        ttftMs: 430,
        tokensPerSec: 70,
        text: `The last lighthouse on Earth received a reply. It arrived as a thin blue pulse, older than the rust on the gallery rail. Mara logged the bearing and climbed the stair with the lamp key in her fist. For forty years the beam had spoken to empty water. Tonight the dark answered in the same patient code her grandmother had taught her: not a ship, not a storm warning, but a name. She opened the shutter and sent the name back, once, so the sea would know someone still kept the light.`,
      },
      claude: {
        ttftMs: 590,
        tokensPerSec: 58,
        text: `The last lighthouse on Earth received a reply. It was not loud. A single lamp on the horizon blinked the old harbor greeting, then waited. Ilya had kept the lens polished for a town that no longer existed. He almost called it weather. Then the distant light repeated his own call sign, letter by letter, as if someone had been listening the whole time the maps went blank. He trimmed the wick, answered, and for the first time in years did not feel like the last person awake.`,
      },
      gemini: {
        ttftMs: 260,
        tokensPerSec: 100,
        text: `The last lighthouse on Earth received a reply. Static first, then a clean sequence: three short, one long, the signal reserved for coming home. The keeper checked the log. No vessels. No stations. She answered anyway, because that was the job. Across the black water a second beam rose, unsteady, human. Two lights held each other until dawn, and the ocean, for one night, was not empty.`,
      },
      grok: {
        ttftMs: 320,
        tokensPerSec: 89,
        text: `The last lighthouse on Earth received a reply. Of course it did. The universe has a sick sense of timing. The keeper had already written the shutdown notice. Then the radio coughed up a voice from a boat that should have been myth: "Still there?" He laughed, which surprised him, and keyed back, "Still here." The beam swung out. Somewhere, someone steered toward it. End of the world postponed by one honest sentence.`,
      },
    },
  },
];

export function estimateTokens(text) {
  if (!text || !text.trim()) return 0;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words * 1.32));
}
