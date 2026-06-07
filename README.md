# gambit-coffee ☕

[![powered by Gambit Coffee](https://gambit-chess-app.vercel.app/api/coffee/badge?label=powered%20by&value=Gambit%20Coffee&color=8b5a2b)](https://gambit-chess-app.vercel.app/coffee)

A tiny, **zero-dependency** TypeScript/JS client for the **Gambit Coffee Shop API** — free, open chess building blocks: puzzles, openings, board images, game replays, and an AI coach.

- 🧩 3M+ rated, themed puzzles (search, random, daily, recommend, packs)
- ♟️ Openings — search, identify, explore
- 🖼️ Board images (FEN → SVG) + animated game replays
- 🤖 Coachy — an AI chess coach (personal use, free 2¢/day)
- 🔑 No key for the data API · open CORS · made for AIs

**Full docs + live explorer:** https://gambit-chess-app.vercel.app/coffee/docs
**Feed your AI the whole API:** https://gambit-chess-app.vercel.app/api/coffee/llms.txt

## Install

```bash
npm install gambit-coffee
```

Or just copy [`src/index.ts`](./src/index.ts) into your project — it's one dependency-free file.

## Quickstart

```ts
import { createClient } from "gambit-coffee";

const coffee = createClient();

// Daily puzzle + a board image
const p = await coffee.dailyPuzzle();
console.log(p.fen, p.solutionSan);
const img = coffee.boardUrl(p.fen); // → <img src={img}>

// Search by theme + rating
const forks = await coffee.searchPuzzles({ themes: "fork", ratingMax: 1500, limit: 5 });

// Name an opening
const op = await coffee.identifyOpening("e4,c5,Nf3,d6"); // → "Sicilian Defense"
```

## AI coach (Coffee Link)

The coach needs a personal **Coffee Link key** (get one at
[Gambit → Settings → Coffee Link](https://gambit-chess-app.vercel.app/settings)). It's for
personal/hobby use and metered per day — for high-traffic apps use
[OpenRouter](https://openrouter.ai) directly.

```ts
const coffee = createClient({ key: "clink_your_key" });

const { reply } = await coffee.coach({
  promptId: "coach-tutor",
  variables: { fen, side_to_move: "white", rating: "1200", theme: "forks" },
  input: "What should I look for here?",
});
console.log(reply);
```

## API surface

| Method | What |
| --- | --- |
| `searchPuzzles({themes, ratingMin, ratingMax, limit})` | Search the pool |
| `puzzle(id)` / `randomPuzzle()` / `dailyPuzzle()` | Fetch puzzles |
| `recommend(rating, themes?, limit?)` | Rating-tuned set |
| `pack(id)` | A curated themed pack |
| `openings(q?)` / `identifyOpening(moves)` / `exploreOpenings(moves)` | Openings |
| `legal(fen)` | Legal moves + status + material |
| `frames(pgn)` | Per-move frames |
| `themes()` | All theme tags |
| `boardUrl(fen, size?, flip?)` | SVG board image URL |
| `animateUrl(pgn, ms?, size?)` | Animated game SVG URL |
| `badgeUrl(label?, value?, color?)` | README badge URL |
| `coach(req)` | AI coach (needs key) |

## Embeds (no code)

```html
<iframe src="https://gambit-chess-app.vercel.app/coffee/embed/daily" width="360" height="400" frameborder="0"></iframe>
```

## License

MIT — puzzle data from the [Lichess open puzzle database](https://database.lichess.org/#puzzles) (CC0).
Be kind to the shared API: cache what you can.
