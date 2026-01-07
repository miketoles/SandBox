# Lag Arbitrage Demo (Fake Data)

## Purpose
A visual prototype that explains a “spot-vs-market lag” strategy using synthetic data. The demo should feel like a real trading dashboard without connecting to any exchanges or prediction markets.

## Goals
- Communicate how spot movement can outrun market odds.
- Show steady, mechanical trade sizing and a smooth equity curve.
- Keep the interface readable, dramatic, and glanceable.
- Be fully offline and safe: no live trading, no external APIs.

## Non-Goals
- No live market data, wallets, or order execution.
- No financial advice or optimization.

## UX Overview
- **Hero**: Big title + description of the lag signal.
- **Signal panel**: A dual-line sparkline: spot BTC vs lagging market odds.
- **Opportunity panel**: Shows live synthetic spread and threshold triggers.
- **Trade tape**: Rolling list of small, consistent trades.
- **Equity curve**: Smooth rising line with tiny drawdowns to convey steady edge.

## Visual Direction
- Dark, cinematic surface with a warm gradient glow.
- Monospace accents for quantitative data.
- Card layout with soft borders and motion on load.

## Data Model (Fake)
- `spotPrice`: simulated random walk with momentum bursts.
- `marketOdds`: lagged/low-pass version of spot direction.
- `edge`: difference between spot direction and market odds.
- `trade`: small, fixed-size positions opened when `edge > threshold`.
- `equity`: cumulative sum of micro-profits with occasional noise.

## Architecture
- **HTML**: semantic structure, cards, and placeholders.
- **CSS**: theme variables, gradient background, layout grid, subtle animation.
- **JS**: in-browser generator for data stream; updates UI every second.

## Implementation Notes
- Use a simple random-walk with occasional momentum pulses.
- Create a “lag” by applying a smoothing factor to the odds line.
- For each tick, compute a fake “edge” in cents and emit a trade if above a threshold.
- Cap trade size to a constant to emphasize discipline.

## Future Enhancements
- Replay control (play/pause/scrub through history).
- Exportable session summary.
- Scenario toggles (high-vol vs low-vol regimes).
- Optional backtest mode with seeded randomness.
