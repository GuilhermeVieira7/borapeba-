import "server-only";

import type { Activity, StorageInfo, SubmissionRecord } from "./types";

/**
 * Armazenamento privado e temporário da demonstração.
 *
 * - Produção (Vercel): Redis via API REST (Upstash, instalado pelo Marketplace da Vercel).
 *   Cada chave recebe `EXPIREAT` igual ao fim da atividade, então o próprio Redis apaga tudo
 *   automaticamente, mesmo que ninguém abra o painel de novo.
 * - Desenvolvimento local: memória do processo, com a mesma regra de expiração.
 *
 * Nada aqui é público: não existe URL direta para fotos. Elas só saem pela rota autenticada
 * do painel do professor.
 */

const PREFIX = "bp:demo";
const K = {
  activity: `${PREFIX}:atividade`,
  submissions: (aid: string) => `${PREFIX}:${aid}:envios`,
  photo: (aid: string, sid: string) => `${PREFIX}:${aid}:foto:${sid}`,
  rate: (bucket: string) => `${PREFIX}:limite:${bucket}`,
};

export interface DemoStore {
  info: StorageInfo;
  getActivity(): Promise<Activity | null>;
  setActivity(activity: Activity): Promise<void>;
  addSubmission(activity: Activity, record: SubmissionRecord, photoBase64: string | null): Promise<void>;
  countSubmissions(activityId: string): Promise<number>;
  listSubmissions(activityId: string): Promise<SubmissionRecord[]>;
  getSubmission(activityId: string, id: string): Promise<SubmissionRecord | null>;
  getPhoto(activityId: string, id: string): Promise<string | null>;
  deleteSubmission(activityId: string, id: string): Promise<void>;
  /** Apaga a atividade, todos os envios e todas as fotos. */
  deleteAll(): Promise<void>;
  /** Contador com janela fixa. Devolve o total depois de somar 1. */
  hit(bucket: string, windowSeconds: number): Promise<number>;
}

const expireAtSeconds = (activity: Activity) => Math.ceil(new Date(activity.expiraEm).getTime() / 1000);

/* ------------------------------------------------------------------ */
/* Redis (REST)                                                        */
/* ------------------------------------------------------------------ */

type Command = (string | number)[];

function redisStore(url: string, token: string): DemoStore {
  const base = url.replace(/\/$/, "");

  async function pipeline(commands: Command[]): Promise<unknown[]> {
    const res = await fetch(`${base}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Redis respondeu ${res.status}`);
    const data = (await res.json()) as { result?: unknown; error?: string }[];
    return data.map((item) => {
      if (item.error) throw new Error(`Redis: ${item.error}`);
      return item.result;
    });
  }
  const run = async (command: Command) => (await pipeline([command]))[0];

  const parse = <T,>(raw: unknown): T | null => {
    if (typeof raw !== "string") return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  };

  const store: DemoStore = {
    info: { tipo: "redis", descricao: "Redis privado com expiração automática" },

    async getActivity() {
      const activity = parse<Activity>(await run(["GET", K.activity]));
      return activity && new Date(activity.expiraEm).getTime() > Date.now() ? activity : null;
    },

    async setActivity(activity) {
      await run(["SET", K.activity, JSON.stringify(activity), "EXAT", expireAtSeconds(activity)]);
    },

    async addSubmission(activity, record, photo) {
      const at = expireAtSeconds(activity);
      const commands: Command[] = [
        ["HSET", K.submissions(activity.id), record.id, JSON.stringify(record)],
        ["EXPIREAT", K.submissions(activity.id), at],
      ];
      if (photo) commands.push(["SET", K.photo(activity.id, record.id), photo, "EXAT", at]);
      await pipeline(commands);
    },

    async countSubmissions(aid) {
      return Number(await run(["HLEN", K.submissions(aid)])) || 0;
    },

    async listSubmissions(aid) {
      const flat = (await run(["HGETALL", K.submissions(aid)])) as string[] | null;
      const list: SubmissionRecord[] = [];
      for (let i = 1; flat && i < flat.length; i += 2) {
        const rec = parse<SubmissionRecord>(flat[i]);
        if (rec) list.push(rec);
      }
      return list;
    },

    async getSubmission(aid, id) {
      return parse<SubmissionRecord>(await run(["HGET", K.submissions(aid), id]));
    },

    async getPhoto(aid, id) {
      const raw = await run(["GET", K.photo(aid, id)]);
      return typeof raw === "string" ? raw : null;
    },

    async deleteSubmission(aid, id) {
      await pipeline([
        ["HDEL", K.submissions(aid), id],
        ["DEL", K.photo(aid, id)],
      ]);
    },

    async deleteAll() {
      const activity = parse<Activity>(await run(["GET", K.activity]));
      const commands: Command[] = [["DEL", K.activity]];
      if (activity) {
        const ids = ((await run(["HKEYS", K.submissions(activity.id)])) as string[] | null) ?? [];
        commands.push(["DEL", K.submissions(activity.id)]);
        for (const id of ids) commands.push(["DEL", K.photo(activity.id, id)]);
      }
      await pipeline(commands);
    },

    async hit(bucket, windowSeconds) {
      const [, count] = await pipeline([
        ["SET", K.rate(bucket), 0, "EX", windowSeconds, "NX"],
        ["INCR", K.rate(bucket)],
      ]);
      return Number(count) || 0;
    },
  };
  return store;
}

/* ------------------------------------------------------------------ */
/* Memória (desenvolvimento local)                                     */
/* ------------------------------------------------------------------ */

interface MemoryState {
  values: Map<string, { value: unknown; expiresAt: number }>;
}

const globalForStore = globalThis as unknown as { __bpDemoMemory?: MemoryState };

function memoryStore(): DemoStore {
  const state = (globalForStore.__bpDemoMemory ??= { values: new Map() });

  const sweep = () => {
    const now = Date.now();
    for (const [key, entry] of state.values) if (entry.expiresAt <= now) state.values.delete(key);
  };
  const get = <T,>(key: string): T | null => {
    sweep();
    return (state.values.get(key)?.value as T) ?? null;
  };
  const set = (key: string, value: unknown, expiresAt: number) => state.values.set(key, { value, expiresAt });
  const subs = (aid: string) => get<Map<string, SubmissionRecord>>(K.submissions(aid));

  return {
    info: { tipo: "memoria", descricao: "Memória do servidor local (apenas desenvolvimento)" },

    async getActivity() {
      return get<Activity>(K.activity);
    },
    async setActivity(activity) {
      set(K.activity, activity, new Date(activity.expiraEm).getTime());
    },
    async addSubmission(activity, record, photo) {
      const expiresAt = new Date(activity.expiraEm).getTime();
      const map = subs(activity.id) ?? new Map<string, SubmissionRecord>();
      map.set(record.id, record);
      set(K.submissions(activity.id), map, expiresAt);
      if (photo) set(K.photo(activity.id, record.id), photo, expiresAt);
    },
    async countSubmissions(aid) {
      return subs(aid)?.size ?? 0;
    },
    async listSubmissions(aid) {
      return [...(subs(aid)?.values() ?? [])];
    },
    async getSubmission(aid, id) {
      return subs(aid)?.get(id) ?? null;
    },
    async getPhoto(aid, id) {
      return get<string>(K.photo(aid, id));
    },
    async deleteSubmission(aid, id) {
      subs(aid)?.delete(id);
      state.values.delete(K.photo(aid, id));
    },
    async deleteAll() {
      for (const key of [...state.values.keys()]) if (!key.startsWith(`${PREFIX}:limite:`)) state.values.delete(key);
    },
    async hit(bucket, windowSeconds) {
      const key = K.rate(bucket);
      const current = get<number>(key);
      const entry = state.values.get(key);
      const next = (current ?? 0) + 1;
      set(key, next, entry && current !== null ? entry.expiresAt : Date.now() + windowSeconds * 1000);
      return next;
    },
  };
}

/* ------------------------------------------------------------------ */

/**
 * Escolhe o armazenamento.
 *
 * - Com Redis configurado, usa Redis (privado, confiável e com expiração automática).
 * - Sem Redis, cai na memória do processo, para a demonstração **funcionar sem nenhum
 *   setup**. É efêmera e some ao reiniciar; em funções serverless (Vercel) pode não ser
 *   compartilhada entre instâncias, então o painel do professor fica melhor-esforço. Como
 *   os dados nunca vão para disco e expiram sozinhos, isso não enfraquece a privacidade.
 *
 * Sempre devolve um armazenamento — nunca `null` —, de modo que a tela "Quer participar?"
 * aparece mesmo sem configuração.
 */
export function getStore(): DemoStore {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStore(url, token);
  return memoryStore();
}

export const UNAVAILABLE_STORAGE: StorageInfo = {
  tipo: "indisponivel",
  descricao: "Armazenamento não configurado.",
};
