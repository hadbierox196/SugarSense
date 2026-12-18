import {
  get,
  limitToLast,
  onValue,
  query,
  ref,
  set,
  update,
  type Unsubscribe,
} from 'firebase/database';
import { ensureUser, fb } from '../firebase/client';
import { withTimeout } from './timeout';
import { buildSnapshot, deriveAlerts, readState } from './snapshot';
import {
  DEFAULT_RULES,
  DEFAULT_SCOPE,
  type AlertRules,
  type CareAlert,
  type Scope,
  type ShareMeta,
  type Snapshot,
  type Viewer,
} from './types';

const W = <X,>(p: Promise<X>, what = 'the Firebase database') => withTimeout(p, what, 15_000);

/* ---------- local storage helpers (this browser only) ---------- */
const MINE = 'ss.care.mine'; // links I created: quick cache so sync can run without a round trip
const SENT = 'ss.care.sent'; // alert ids already pushed
const FOLLOW = 'ss.care.following'; // links I was sent by someone else
const ME = 'ss.care.me'; // my display name / phone

const jget = <T,>(k: string, d: T): T => {
  try {
    const r = localStorage.getItem(k);
    return r ? (JSON.parse(r) as T) : d;
  } catch {
    return d;
  }
};
const jset = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage full or blocked */
  }
};
/** RTDB rejects `undefined`; strip it. */
const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

type MineCache = Record<string, Pick<ShareMeta, 'scope' | 'rules' | 'active' | 'patient' | 'expiresAt'>>;
export const getMineCache = () => jget<MineCache>(MINE, {});
const putMine = (c: MineCache) => jset(MINE, c);

export type Me = { name: string; phone: string };
export const getMe = () => jget<Me>(ME, { name: '', phone: '' });
export const setMe = (m: Me) => jset(ME, m);

export type Following = { token: string; patient: string; addedAt: number };
export const getFollowing = () => jget<Following[]>(FOLLOW, []);
export function follow(token: string, patient: string) {
  const l = getFollowing().filter((f) => f.token !== token);
  l.unshift({ token, patient, addedAt: Date.now() });
  jset(FOLLOW, l);
}
export function unfollowLocal(token: string) {
  jset(FOLLOW, getFollowing().filter((f) => f.token !== token));
}

/** Accepts a full link or a bare token and returns the token (or null). */
export function parseToken(input: string): string | null {
  const v = String(input || '').trim();
  // A link anywhere in the text (e.g. a whole WhatsApp message), or the bare code on its own.
  const m = v.match(/\/care\/([A-Za-z0-9_-]{22,64})(?![A-Za-z0-9_-])/) || v.match(/^([A-Za-z0-9_-]{22,64})$/);
  return m ? m[1] : null;
}

export function newToken(): string {
  const a = new Uint8Array(18); // 144 bits
  crypto.getRandomValues(a);
  return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/** Public address people open. Set NEXT_PUBLIC_APP_URL to your live site; otherwise the address you are using now. */
const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
export const appOrigin = () => APP_URL || location.origin;
export const linkFor = (token: string) => `${appOrigin()}/care/${token}`;
/** True when the link would only open on this device / home network (localhost, 192.168.x.x, ...). */
export function linkIsLocal(): boolean {
  try {
    const h = new URL(appOrigin()).hostname;
    return /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$)|\.local$/i.test(h);
  } catch {
    return false;
  }
}

/* ---------- patient side ---------- */
export type NewShare = {
  label: string;
  patient: string;
  phone?: string;
  scope: Scope;
  rules: AlertRules;
  expiresInDays: number | null;
};

export async function createShare(input: NewShare): Promise<string> {
  const u = await ensureUser();
  const { db } = fb();
  const token = newToken();
  const meta: ShareMeta = clean({
    owner: u.uid,
    label: input.label.trim(),
    patient: input.patient.trim(),
    ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
    scope: input.scope,
    rules: input.rules,
    active: true,
    createdAt: Date.now(),
    ...(input.expiresInDays ? { expiresAt: Date.now() + input.expiresInDays * 864e5 } : {}),
  });
  // Two plain writes (not one root-level multi-path update) so each one is checked against its own rule.
  await W(set(ref(db, `shares/${token}`), meta));
  try {
    await W(set(ref(db, `owners/${u.uid}/shares/${token}`), true));
  } catch (e) {
    await set(ref(db, `shares/${token}`), null).catch(() => {}); // don't leave a link that isn't in the owner's list
    throw e;
  }
  const c = getMineCache();
  c[token] = { scope: meta.scope, rules: meta.rules, active: true, patient: meta.patient, expiresAt: meta.expiresAt ?? null };
  putMine(c);
  setMe({ name: input.patient.trim(), phone: input.phone?.trim() || '' });
  // The link now exists. Pushing the first summary must not make creation look like it failed:
  // if it errors, the next sync (on save, on focus, every 5 min) fills it in.
  try {
    await syncNow(true);
  } catch (e) {
    console.warn('[care] first sync failed; link was still created', e);
  }
  return token;
}

export async function updateShare(
  token: string,
  patch: Partial<Pick<ShareMeta, 'label' | 'patient' | 'phone' | 'scope' | 'rules' | 'active' | 'expiresAt'>>
) {
  await ensureUser();
  const { db } = fb();
  const body: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) body[k] = v === undefined ? null : v;
  await W(update(ref(db, `shares/${token}`), clean(body)));
  const c = getMineCache();
  if (c[token]) {
    Object.assign(c[token], patch);
    putMine(c);
  }
  await syncNow(true);
}

/** Deletes the link and everything shared through it. */
export async function stopShare(token: string) {
  const u = await ensureUser();
  const { db } = fb();
  await W(update(ref(db), {
    [`shares/${token}`]: null,
    [`snapshots/${token}`]: null,
    [`alerts/${token}`]: null,
    [`viewers/${token}`]: null,
    [`owners/${u.uid}/shares/${token}`]: null,
  }));
  const c = getMineCache();
  delete c[token];
  putMine(c);
}

let syncing = false;
let again = false;
/** Pushes the latest summary (and any new alerts) for every active link. Safe to call often. */
export async function syncNow(force = false) {
  const mine = getMineCache();
  const now = Date.now();
  const tokens = Object.keys(mine).filter((t) => mine[t].active !== false && !(mine[t].expiresAt && mine[t].expiresAt! < now));
  if (!tokens.length) return;
  if (syncing) {
    again = true;
    return;
  }
  const S = readState() ?? {}; // a brand-new user still gets a (blank) summary, so family don't wait forever
  syncing = true;
  try {
    await ensureUser();
    const { db } = fb();
    const sent = jget<Record<string, string[]>>(SENT, {});
    for (const t of tokens) {
      const m = mine[t];
      const snap: Snapshot = buildSnapshot(S, m.scope, now);
      await W(set(ref(db, `snapshots/${t}`), clean(snap)));
      const list = sent[t] || (sent[t] = []);
      for (const a of deriveAlerts(S, m.rules, m.patient, now)) {
        if (list.includes(a.id)) continue;
        const exists = (await W(get(ref(db, `alerts/${t}/${a.id}`)))).exists();
        if (!exists) {
          const { id, ...rest } = a;
          void id;
          await W(set(ref(db, `alerts/${t}/${a.id}`), clean({ ...rest, ack: false })));
        }
        list.push(a.id);
      }
      sent[t] = list.slice(-200);
    }
    jset(SENT, sent);
  } catch (e) {
    if (force) throw e;
    console.warn('[care] sync failed', e);
  } finally {
    syncing = false;
    if (again) {
      again = false;
      void syncNow();
    }
  }
}

export type MineItem = {
  token: string;
  meta: ShareMeta | null;
  viewers: Record<string, Viewer>;
  lastAlert: CareAlert | null;
};

const MINE_SWR = 'ss.care.mine.swr';
/** Last list we showed: painted instantly on open (stale), then replaced by the live feed (revalidate). */
export const getMineSwr = () => jget<MineItem[] | null>(MINE_SWR, null);

/** Live list of the links I created, with who has opened them and the latest alert. */
export function subscribeMine(cb: (items: MineItem[]) => void, onError?: (e: Error) => void): Unsubscribe {
  let offAll: Unsubscribe | null = null;
  let dead = false;
  const state = new Map<string, MineItem>();
  const inner = new Map<string, Unsubscribe[]>();
  const emit = () => {
    const list = [...state.values()].sort((a, b) => (b.meta?.createdAt ?? 0) - (a.meta?.createdAt ?? 0));
    if (list.every((i) => i.meta)) jset(MINE_SWR, list); // only cache a complete picture
    cb(list);
  };

  ensureUser()
    .then((u) => {
      if (dead) return;
      const { db } = fb();
      offAll = onValue(
        ref(db, `owners/${u.uid}/shares`),
        (snap) => {
          const tokens = Object.keys(snap.val() || {});
          for (const t of [...state.keys()]) {
            if (!tokens.includes(t)) {
              inner.get(t)?.forEach((f) => f());
              inner.delete(t);
              state.delete(t);
            }
          }
          for (const t of tokens) {
            if (state.has(t)) continue;
            state.set(t, { token: t, meta: null, viewers: {}, lastAlert: null });
            inner.set(t, [
              onValue(ref(db, `shares/${t}`), (s) => {
                const it = state.get(t);
                if (it) {
                  it.meta = s.val();
                  emit();
                }
              }),
              onValue(ref(db, `viewers/${t}`), (s) => {
                const it = state.get(t);
                if (it) {
                  it.viewers = s.val() || {};
                  emit();
                }
              }),
              onValue(query(ref(db, `alerts/${t}`), limitToLast(1)), (s) => {
                const it = state.get(t);
                if (!it) return;
                const v = s.val() || {};
                const id = Object.keys(v)[0];
                it.lastAlert = id ? { id, ...v[id] } : null;
                emit();
              }),
            ]);
          }
          emit();
        },
        (e) => onError?.(e)
      );
    })
    .catch((e) => onError?.(e));

  return () => {
    dead = true;
    offAll?.();
    inner.forEach((l) => l.forEach((f) => f()));
  };
}

/* ---------- family side ---------- */
export async function joinShare(token: string, name: string) {
  const u = await ensureUser();
  const { db } = fb();
  const now = Date.now();
  const cur = await W(get(ref(db, `viewers/${token}/${u.uid}`))).catch(() => null);
  await W(set(ref(db, `viewers/${token}/${u.uid}`), {
    name: name || 'A family member',
    joinedAt: cur?.val()?.joinedAt ?? now,
    lastSeen: now,
    ...(cur?.val()?.fcm ? { fcm: cur.val().fcm } : {}),
  }));
}
export async function touchViewer(token: string) {
  const u = await ensureUser();
  await W(update(ref(fb().db, `viewers/${token}/${u.uid}`), { lastSeen: Date.now() }));
}
export async function leaveShare(token: string) {
  const u = await ensureUser();
  await W(set(ref(fb().db, `viewers/${token}/${u.uid}`), null)).catch(() => {});
  unfollowLocal(token);
}
export async function ackAlert(token: string, id: string, name: string) {
  await ensureUser();
  await W(update(ref(fb().db, `alerts/${token}/${id}`), { ack: true, ackBy: name || 'A family member', ackAt: Date.now() }));
}

export type ShareFeed = {
  meta: ShareMeta | null | undefined; // undefined = loading, null = missing / stopped
  snap: Snapshot | null | undefined;
  alerts: CareAlert[] | undefined;
  error: string | null;
};

export function watchShare(token: string, onChange: (f: Partial<ShareFeed>) => void): Unsubscribe {
  let dead = false;
  const offs: Unsubscribe[] = [];
  let dataOffs: Unsubscribe[] = [];
  let activeKey = '';
  let answered = false;
  const wait = setTimeout(() => {
    if (!answered && !dead) onChange({ meta: null, error: 'care/timeout: no answer from the sharing service' });
  }, 12_000);

  const attachData = (db: ReturnType<typeof fb>['db']) => {
    dataOffs.forEach((f) => f());
    dataOffs = [
      onValue(
        ref(db, `snapshots/${token}`),
        (s) => onChange({ snap: s.val() ?? null }),
        () => onChange({ snap: null })
      ),
      onValue(
        query(ref(db, `alerts/${token}`), limitToLast(30)),
        (s) => {
          const v = s.val() || {};
          const list: CareAlert[] = Object.keys(v).map((id) => ({ id, ...v[id] }));
          list.sort((a, b) => b.t - a.t);
          onChange({ alerts: list });
        },
        () => onChange({ alerts: [] })
      ),
    ];
  };

  ensureUser()
    .then(() => {
      if (dead) return;
      const { db } = fb();
      offs.push(
        onValue(
          ref(db, `shares/${token}`),
          (s) => {
            answered = true;
            clearTimeout(wait);
            const meta = (s.val() as ShareMeta | null) ?? null;
            onChange({ meta, error: null });
            // (Re)attach data listeners whenever the link flips between paused and live,
            // because a denied read cancels a listener for good.
            const key = meta ? `${meta.active}|${meta.expiresAt ?? ''}` : 'none';
            if (key !== activeKey) {
              activeKey = key;
              if (meta) attachData(db);
              else {
                dataOffs.forEach((f) => f());
                dataOffs = [];
                onChange({ snap: null, alerts: [] });
              }
            }
          },
          (e) => {
            answered = true;
            clearTimeout(wait);
            onChange({ meta: null, error: e.message });
          }
        )
      );
    })
    .catch((e) => {
      answered = true;
      clearTimeout(wait);
      onChange({ meta: null, error: `${e?.code || ''} ${e?.message || 'offline'}`.trim() });
    });

  return () => {
    dead = true;
    clearTimeout(wait);
    offs.forEach((f) => f());
    dataOffs.forEach((f) => f());
  };
}

export { DEFAULT_RULES, DEFAULT_SCOPE };
