/**
 * gambit-coffee — a tiny, zero-dependency client for the Gambit Coffee Shop API.
 * Free, open chess: puzzles, openings, board images, game replays, and an AI coach.
 *
 * Docs: https://gambit-chess-app.vercel.app/coffee/docs
 */

export const DEFAULT_BASE = "https://gambit-chess-app.vercel.app/api/coffee";

export interface ApiPuzzle {
  id: string;
  fen: string;
  sideToMove: "white" | "black";
  solution: string[];
  solutionSan: string[];
  rating: number;
  themes: string[];
  lichessUrl: string;
}

export interface ApiOpening {
  eco: string;
  name: string;
  moves: string[];
  fen: string;
  pgn: string;
}

export interface GameFrame {
  ply: number;
  san: string;
  fen: string;
}

export interface CoachReply {
  reply: string;
  plan: string;
  shared: boolean;
  budgetUsd: number;
  remainingUsd: number;
  note: string;
}

export interface CoachRequest {
  input: string;
  promptId?: string;
  system?: string;
  variables?: Record<string, string>;
  history?: { role: "user" | "assistant"; content: string }[];
  model?: string;
}

export interface CoffeeOptions {
  /** Override the API base (defaults to the public Coffee Shop). */
  base?: string;
  /** A Coffee Link key (clink_…) — only needed for the AI coach. */
  key?: string;
  /** Custom fetch (e.g. node-fetch on old runtimes). Defaults to global fetch. */
  fetch?: typeof fetch;
}

function qs(params: Record<string, string | number | undefined>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function createClient(opts: CoffeeOptions = {}) {
  const base = (opts.base ?? DEFAULT_BASE).replace(/\/$/, "");
  const f = opts.fetch ?? fetch;
  const getJson = async (path: string) => {
    const r = await f(`${base}${path}`);
    if (!r.ok) throw new Error(`Coffee Shop ${r.status}: ${await r.text()}`);
    return r.json();
  };

  return {
    base,

    /** Search puzzles by theme + rating. */
    async searchPuzzles(params: {
      themes?: string | string[];
      ratingMin?: number;
      ratingMax?: number;
      limit?: number;
    } = {}): Promise<ApiPuzzle[]> {
      const themes = Array.isArray(params.themes) ? params.themes.join(",") : params.themes;
      const data = await getJson(`/puzzles${qs({ ...params, themes })}`);
      return data.puzzles;
    },

    /** Fetch one puzzle by id. */
    async puzzle(id: string): Promise<ApiPuzzle> {
      return (await getJson(`/puzzles/${encodeURIComponent(id)}`)).puzzle;
    },

    /** A random puzzle (optional theme/rating filters). */
    async randomPuzzle(params: { themes?: string; ratingMin?: number; ratingMax?: number } = {}): Promise<ApiPuzzle> {
      return (await getJson(`/random${qs(params)}`)).puzzle;
    },

    /** The daily puzzle (same for everyone, UTC). */
    async dailyPuzzle(): Promise<ApiPuzzle> {
      return (await getJson(`/daily`)).puzzle;
    },

    /** Puzzles tuned to a player's rating, optionally focused on a theme. */
    async recommend(rating: number, themes?: string, limit = 5): Promise<ApiPuzzle[]> {
      return (await getJson(`/recommend${qs({ rating, themes, limit })}`)).puzzles;
    },

    /** A curated, themed puzzle pack. */
    async pack(id: string): Promise<{ pack: unknown; puzzles: ApiPuzzle[] }> {
      return getJson(`/pack${qs({ id })}`);
    },

    /** Search openings by name or ECO. */
    async openings(q?: string): Promise<ApiOpening[]> {
      return (await getJson(`/openings${qs({ q })}`)).openings;
    },

    /** Name the opening from a line of SAN moves. */
    async identifyOpening(moves: string | string[]): Promise<ApiOpening | null> {
      const m = Array.isArray(moves) ? moves.join(",") : moves;
      return (await getJson(`/openings/identify${qs({ moves: m })}`)).opening;
    },

    /** Known continuations from a played line. */
    async exploreOpenings(moves: string | string[]) {
      const m = Array.isArray(moves) ? moves.join(",") : moves;
      return (await getJson(`/openings/explore${qs({ moves: m })}`)).continuations;
    },

    /** Position info: legal moves, status, material (no engine). */
    async legal(fen: string) {
      return getJson(`/legal${qs({ fen })}`);
    },

    /** A PGN/move list split into per-move frames. */
    async frames(pgn: string): Promise<GameFrame[]> {
      return (await getJson(`/frames${qs({ pgn })}`)).frames;
    },

    /** Every searchable theme + label + blurb. */
    async themes() {
      return (await getJson(`/themes`)).themes;
    },

    /** URL of an SVG board image for a FEN (drop into <img>). */
    boardUrl(fen: string, size = 360, flip = false): string {
      return `${base}/board${qs({ fen, size, flip: flip ? "1" : undefined })}`;
    },

    /** URL of a self-animating SVG game replay. */
    animateUrl(pgn: string, ms = 800, size = 320): string {
      return `${base}/animate${qs({ pgn, ms, size })}`;
    },

    /** URL of a README badge. */
    badgeUrl(label = "powered by", value = "Gambit Coffee", color = "8b5a2b"): string {
      return `${base}/badge${qs({ label, value, color })}`;
    },

    /**
     * Ask Coachy, the AI chess coach. Needs a Coffee Link key (personal use).
     * Get one at https://gambit-chess-app.vercel.app/settings → Coffee Link.
     */
    async coach(req: CoachRequest): Promise<CoachReply> {
      if (!opts.key) throw new Error("coach() needs a Coffee Link key — pass { key } to createClient.");
      const r = await f(`${base}/coach`, {
        method: "POST",
        headers: { Authorization: `Bearer ${opts.key}`, "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(`Coach ${r.status}: ${data.error ?? "error"}`);
      return data;
    },
  };
}

export type CoffeeClient = ReturnType<typeof createClient>;
