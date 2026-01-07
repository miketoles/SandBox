const signalCanvas = document.getElementById("signalChart");
const equityCanvas = document.getElementById("equityChart");
const pnlValue = document.getElementById("pnlValue");
const predictionCount = document.getElementById("predictionCount");
const tradeTape = document.getElementById("tradeTape");
const toggleStream = document.getElementById("toggleStream");

const maxPoints = 60;
const fixedSize = 85;

const params = {
  volatility: 12,
  lagFactor: 0.08,
  entryThreshold: 0.12,
  pnlScale: 4200,
};

const volatilityInput = document.getElementById("volatilityInput");
const lagInput = document.getElementById("lagInput");
const thresholdInput = document.getElementById("thresholdInput");
const scaleInput = document.getElementById("scaleInput");
const volatilityValue = document.getElementById("volatilityValue");
const lagValue = document.getElementById("lagValue");
const thresholdValue = document.getElementById("thresholdValue");
const scaleValue = document.getElementById("scaleValue");

let spot = 43210;
let odds = 0.5;
let pnl = 0;
let trades = 0;
let running = true;
let regime = "Calm";
let momentum = 0;

const spotSeries = Array.from({ length: maxPoints }, () => spot);
const oddsSeries = Array.from({ length: maxPoints }, () => odds);
const equitySeries = Array.from({ length: maxPoints }, () => pnl);
const markets = [
  {
    title: "Bitcoin Up or Down on November 2?",
    subtitle: "114,498.5 Down at 39c",
  },
  {
    title: "Bitcoin Up or Down on November 16?",
    subtitle: "75,836.8 Down at 50c",
  },
  {
    title: "Bitcoin Up or Down on October 21?",
    subtitle: "42,466.1 Up at 23c",
  },
  {
    title: "Will the price of Bitcoin be above $106,000 on November 10?",
    subtitle: "74,286.7 No at 59c",
  },
  {
    title: "Will the price of Bitcoin be above $86,000 on November 22?",
    subtitle: "165,975.1 No at 84c",
  },
  {
    title: "Will the price of Bitcoin be above $110,000 on October 30?",
    subtitle: "58,941.5 No at 40c",
  },
];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function pickRegime() {
  const roll = Math.random();
  if (roll > 0.9) return "Hot";
  if (roll < 0.15) return "Choppy";
  return "Calm";
}

function updateRegime() {
  const next = pickRegime();
  if (next !== regime) {
    regime = next;
  }
}

function simulateSpot() {
  const burst = regime === "Hot" ? params.volatility * 2.8 : regime === "Choppy" ? params.volatility * 1.5 : params.volatility;
  momentum += (Math.random() - 0.48) * burst;
  momentum = clamp(momentum, -120, 120);
  spot += momentum * 0.6 + (Math.random() - 0.5) * 20;
  return spot;
}

function simulateOdds(spotDelta) {
  odds += spotDelta * params.lagFactor * 0.0003;
  odds += (Math.random() - 0.5) * 0.002;
  odds = clamp(odds, 0.38, 0.62);
  return odds;
}

function computeEdge(spotDelta) {
  const implied = 0.5 + clamp(spotDelta / 900, -0.12, 0.12);
  return (implied - odds) * 100;
}

function addTrade(edge) {
  const profit = Math.max(edge - params.entryThreshold, 0.02) * (fixedSize / 100);
  pnl += profit * params.pnlScale;
  trades += 1;
  const market = markets[Math.floor(Math.random() * markets.length)];
  const totalBet = 18000 + Math.random() * 140000;
  const amountWon = totalBet + profit * params.pnlScale * (1.2 + Math.random() * 0.6);
  const item = document.createElement("li");
  item.className = "position-row";
  item.innerHTML = `
    <span class="badge">Won</span>
    <div>
      <div class="market-title">${market.title}</div>
      <div class="market-sub">${market.subtitle}</div>
    </div>
    <div class="amount">${formatMoney(totalBet)}</div>
    <div class="amount win">${formatMoney(amountWon)}</div>
    <button class="icon-btn" type="button">↗</button>
  `;
  tradeTape.prepend(item);
  while (tradeTape.children.length > 8) {
    tradeTape.removeChild(tradeTape.lastChild);
  }
}

function formatMoney(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function updateStats() {
  pnlValue.textContent = formatMoney(pnl);
  predictionCount.textContent = trades.toString();
}

function drawLine(ctx, series, color) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const padding = 16;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  series.forEach((value, index) => {
    const x = padding + (index / (series.length - 1)) * (w - padding * 2);
    const y = h - padding - ((value - min) / span) * (h - padding * 2);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function renderSignal() {
  const ctx = signalCanvas.getContext("2d");
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = "#0f151e";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawLine(ctx, spotSeries, getComputedStyle(document.documentElement).getPropertyValue("--spot"));
  drawLine(ctx, oddsSeries, getComputedStyle(document.documentElement).getPropertyValue("--odds"));
}

function renderEquity() {
  const ctx = equityCanvas.getContext("2d");
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = "#0f151e";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawLine(ctx, equitySeries, getComputedStyle(document.documentElement).getPropertyValue("--success"));
}

function tick() {
  updateRegime();
  const prevSpot = spot;
  const nextSpot = simulateSpot();
  const spotDelta = nextSpot - prevSpot;
  const nextOdds = simulateOdds(spotDelta);
  const edge = computeEdge(spotDelta);

  spotSeries.push(nextSpot);
  oddsSeries.push(nextOdds);
  equitySeries.push(pnl);
  spotSeries.shift();
  oddsSeries.shift();
  equitySeries.shift();

  if (Math.abs(edge) > params.entryThreshold) {
    addTrade(edge);
  }

  updateStats();

  renderSignal();
  renderEquity();
}

let interval = setInterval(tick, 1000);

toggleStream.addEventListener("click", () => {
  running = !running;
  toggleStream.textContent = running ? "Pause Stream" : "Resume Stream";
  if (running) {
    interval = setInterval(tick, 1000);
  } else {
    clearInterval(interval);
  }
});

function syncControls() {
  volatilityInput.value = params.volatility;
  lagInput.value = params.lagFactor;
  thresholdInput.value = params.entryThreshold;
  scaleInput.value = params.pnlScale;
  volatilityValue.textContent = params.volatility.toFixed(0);
  lagValue.textContent = params.lagFactor.toFixed(2);
  thresholdValue.textContent = params.entryThreshold.toFixed(2);
  scaleValue.textContent = params.pnlScale.toFixed(0);
}

function bindControl(input, key, formatter) {
  input.addEventListener("input", (event) => {
    params[key] = parseFloat(event.target.value);
    formatter();
  });
}

bindControl(volatilityInput, "volatility", syncControls);
bindControl(lagInput, "lagFactor", syncControls);
bindControl(thresholdInput, "entryThreshold", syncControls);
bindControl(scaleInput, "pnlScale", syncControls);
syncControls();

for (let i = 0; i < 5; i += 1) {
  addTrade(0.2 + Math.random() * 0.2);
}

// Prime UI with initial draws.
renderSignal();
renderEquity();
updateStats();
