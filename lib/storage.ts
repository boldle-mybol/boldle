import type { SavedGame } from "@/types/game";
import migrationRaw from "@/tmp/id-migration.json";
const KEY = "boldle:v1";
const PRACTICE_KEY = "boldle:practice:v1";
const ROOM_KEY = "boldle:room:v1:";

type MigrationPair = readonly [string, string];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMigrationPair(value: unknown): value is MigrationPair {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === "string" &&
    typeof value[1] === "string"
  );
}

// ID 마이그레이션이 완료된 뒤에는 아래 매핑 코드와 tmp/id-migration.json을 모두 삭제한다.
const idMigration = new Map<string, string>();
const newIds = new Set<string>();
for (const row of migrationRaw) {
  if (!isMigrationPair(row)) throw new Error("id-migration.json의 각 원소는 길이 2의 문자열 배열이어야 합니다.");
  const [oldId, newId] = row;
  if (!oldId) throw new Error("id-migration.json의 구 ID는 비어 있을 수 없습니다.");
  if (idMigration.has(oldId)) throw new Error(`id-migration.json에 중복된 구 ID가 있습니다: ${oldId}`);
  if (!newId) continue;
  if (newIds.has(newId)) throw new Error(`id-migration.json에 중복된 새 ID가 있습니다: ${newId}`);
  idMigration.set(oldId, newId);
  newIds.add(newId);
}

const migrateId = (id: string) => idMigration.get(id) ?? id;

function migrateGuess(value: unknown): unknown {
  if (!isRecord(value) || typeof value.id !== "string") return value;
  return { ...value, id: migrateId(value.id) };
}

function migrateSavedGame(value: unknown): unknown {
  if (!isRecord(value)) return value;

  const migrated: Record<string, unknown> = { ...value };
  if (Array.isArray(value.guesses)) migrated.guesses = value.guesses.map(migrateGuess);
  if (isRecord(value.answer) && typeof value.answer.id === "string") {
    migrated.answer = { ...value.answer, id: migrateId(value.answer.id) };
  }

  if (value.status === "playing" && typeof value.state === "string" && Array.isArray(value.guesses) && value.guesses.length > 0) {
    migrated.guesses = [];
    migrated.status = "playing";
    delete migrated.answer;
  }
  delete migrated.state;
  return migrated;
}

function isManagedKey(key: string): boolean {
  return key === KEY || key === PRACTICE_KEY || key.startsWith(ROOM_KEY);
}

export function migrateStoredIds() {
  if (typeof localStorage === "undefined" || idMigration.size === 0) return;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !isManagedKey(key)) continue;

    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    try {
      const migrated = migrateSavedGame(JSON.parse(raw));
      localStorage.setItem(key, JSON.stringify(migrated));
    } catch (error) {
      console.error(`localStorage의 ${key} 데이터를 마이그레이션하지 못했습니다.`, error);
    }
  }
}

export function loadGame(date: string): SavedGame {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (s && s.date === date && Array.isArray(s.guesses)) return s;
  } catch {}
  return { date, guesses: [], status: "playing" };
}
export function saveGame(g: SavedGame) {
  try { localStorage.setItem(KEY, JSON.stringify(g)); } catch {}
}

export function createPracticeRoundId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function loadPracticeGame(date: string): SavedGame {
  try {
    const s = JSON.parse(localStorage.getItem(PRACTICE_KEY) ?? "null");
    if (s && typeof s.roundId === "string" && Array.isArray(s.guesses)) {
      return { ...s, date };
    }
  } catch {}
  const fresh: SavedGame = { date, guesses: [], status: "playing", roundId: createPracticeRoundId() };
  savePracticeGame(fresh);
  return fresh;
}

export function savePracticeGame(g: SavedGame) {
  try { localStorage.setItem(PRACTICE_KEY, JSON.stringify(g)); } catch {}
}

export function loadRoomGame(roomId: string, date: string): SavedGame {
  try {
    const s = JSON.parse(localStorage.getItem(`${ROOM_KEY}${roomId}`) ?? "null");
    if (s && s.roomId === roomId && Array.isArray(s.guesses)) return { ...s, date };
  } catch {}
  return { date, guesses: [], status: "playing", roomId };
}

export function saveRoomGame(g: SavedGame) {
  if (!g.roomId) return;
  try { localStorage.setItem(`${ROOM_KEY}${g.roomId}`, JSON.stringify(g)); } catch {}
}
