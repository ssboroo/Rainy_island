import { resolveRuntimeEnv, type AppEnv } from "./env_types";
import { MultiplayerHub } from "./multiplayer_hub";
import { PortfolioAdminStore } from "./portfolio_admin";
import { verifyWebSocketOrigin } from "./security";
import { createWorldApi } from "./world_api";
import { WorldStore } from "./world_store";

interface IslandBindings extends AppEnv {
  WORLD: { getByName(name: string): { fetch(request: Request): Promise<Response> } };
}

interface IslandContext {
  waitUntil(promise: Promise<unknown>): void;
  storage: {
    sql: {
      exec<T = Record<string, unknown>>(query: string, ...args: (string | number)[]): { toArray(): T[] };
    };
    transactionSync<T>(operation: () => T): T;
  };
}

type IslandSocket = WebSocket & { accept(): void };
declare const WebSocketPair: new () => { 0: WebSocket; 1: IslandSocket };

export class IslandWorld {
  private readonly hub = new MultiplayerHub();
  private api?: ReturnType<typeof createWorldApi>;

  constructor(private readonly context: IslandContext, private readonly bindings: IslandBindings) {
    context.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS state_chunks (name TEXT NOT NULL, position INTEGER NOT NULL, value TEXT NOT NULL, PRIMARY KEY (name, position))",
    );
  }

  private load(name: string): string | undefined {
    const chunks = this.context.storage.sql.exec<{ value: string }>(
      "SELECT value FROM state_chunks WHERE name = ? ORDER BY position", name,
    ).toArray();
    return chunks.length ? chunks.map(({ value }) => value).join("") : undefined;
  }

  private save(name: string, json: string): void {
    const chunkSize = 32_768;
    this.context.storage.transactionSync(() => {
      this.context.storage.sql.exec("DELETE FROM state_chunks WHERE name = ?", name);
      for (let i = 0; i < json.length;) {
        // Avoid cutting a UTF-16 surrogate pair before the SQLite UTF-8 encoding.
        let end = Math.min(json.length, i + chunkSize);
        const before = json.charCodeAt(end - 1);
        if (end < json.length && before >= 0xd800 && before <= 0xdbff) end += 1;
        this.context.storage.sql.exec(
          "INSERT INTO state_chunks (name, position, value) VALUES (?, ?, ?)", name, i, json.slice(i, end),
        );
        i = end;
      }
    });
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/ws") {
      if (request.method !== "GET" || request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
        return new Response(null, { status: 426 });
      }
      if (verifyWebSocketOrigin(request)) return new Response(null, { status: 403 });
      const { 0: client, 1: server } = new WebSocketPair();
      server.accept();
      const peer = this.hub.acceptPeer(server);
      server.addEventListener("message", (event) => {
        if (typeof event.data === "string") peer.receive(event.data);
        else server.close(1003, "Text messages required");
      });
      server.addEventListener("close", peer.close);
      server.addEventListener("error", peer.close);
      return new Response(null, { status: 101, webSocket: client } as ResponseInit);
    }

    const env = resolveRuntimeEnv(this.bindings);
    if (!this.api) {
      const world = new WorldStore({
        getEnv: () => env,
        onBroadcast: (payload) => this.hub.broadcastWorldEvent(payload),
        retainTask: (task) => this.context.waitUntil(task),
        persisted: {
          load: () => this.load("world"),
          save: async (json) => this.save("world", json),
        },
      });
      const admin = new PortfolioAdminStore({
        envPasscode: env.RAINY_ADMIN_PASSCODE,
        persisted: {
          load: () => this.load("admin"),
          save: (json) => this.save("admin", json),
        },
      });
      this.api = createWorldApi(this.hub, world, admin);
    }
    return this.api(request, env, request.headers.get("CF-Connecting-IP") ?? undefined);
  }
}

export default {
  fetch(request: Request, env: IslandBindings): Promise<Response> {
    return env.WORLD.getByName("ub-city").fetch(request);
  },
};
