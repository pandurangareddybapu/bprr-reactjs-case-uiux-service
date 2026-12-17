import { secureStorage } from '../platform/secureStorage';
import { config } from './config';

/**
 * Offline drafts for the explicitly approved operation "case comment".
 * Policy: encrypted at rest (SecureStore), bounded size, 72h retention,
 * one draft per case, cleared on send and on sign-out.
 */
const PREFIX = 'cm.draft.comment.';
const INDEX = 'cm.draft.index';
const RETENTION_MS = 72 * 3_600_000;
const MAX_CHARS = 2000;

interface Draft {
  body: string;
  savedAt: number;
}

async function readIndex(): Promise<string[]> {
  const raw = await secureStorage.getItem(INDEX);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

export const commentDrafts = {
  enabled: config.offlineDrafts,
  async load(caseId: string): Promise<string | null> {
    if (!config.offlineDrafts) return null;
    const raw = await secureStorage.getItem(PREFIX + caseId);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    if (Date.now() - draft.savedAt > RETENTION_MS) {
      await commentDrafts.remove(caseId);
      return null;
    }
    return draft.body;
  },
  async save(caseId: string, body: string) {
    if (!config.offlineDrafts) return;
    if (!body.trim()) return commentDrafts.remove(caseId);
    await secureStorage.setItem(
      PREFIX + caseId,
      JSON.stringify({ body: body.slice(0, MAX_CHARS), savedAt: Date.now() } satisfies Draft),
    );
    const index = await readIndex();
    if (!index.includes(caseId))
      await secureStorage.setItem(INDEX, JSON.stringify([...index, caseId].slice(-50)));
  },
  async remove(caseId: string) {
    await secureStorage.deleteItem(PREFIX + caseId);
  },
  async clearAll() {
    for (const id of await readIndex()) await secureStorage.deleteItem(PREFIX + id);
    await secureStorage.deleteItem(INDEX);
  },
};
