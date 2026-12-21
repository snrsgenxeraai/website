import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import type { RegistrationInput } from "./validation";
import { insertRegistrationInSheet, isSheetsConfigured } from "./sheets-client";

export interface QueuedRegistration {
  idempotencyKey: string;
  queuedAt: string;
  attempts: number;
  data: RegistrationInput;
}

function getQueuePath(): string {
  return process.env.PENDING_QUEUE_PATH || path.join(os.tmpdir(), "snrs-genxeraai-pending-sync.json");
}

export function createIdempotencyKey(data: RegistrationInput): string {
  const canonical = `${data.collegeName.trim().toLowerCase()}|${data.rollNumber.trim().toUpperCase()}`;
  return crypto.createHash("sha256").update(canonical).digest("hex").slice(0, 32);
}

function readQueue(): QueuedRegistration[] {
  const filePath = getQueuePath();
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedRegistration[]): void {
  const filePath = getQueuePath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf8");
  } catch {
    // Non-fatal in read-only sandboxes
  }
}

export function enqueuePendingRegistration(
  data: RegistrationInput,
  idempotencyKey: string
): { queued: true; duplicateInQueue: boolean } {
  const items = readQueue();
  const exists = items.some((i) => i.idempotencyKey === idempotencyKey);
  if (exists) {
    return { queued: true, duplicateInQueue: true };
  }
  items.push({
    idempotencyKey,
    queuedAt: new Date().toISOString(),
    attempts: 1,
    data,
  });
  writeQueue(items);
  return { queued: true, duplicateInQueue: false };
}

export function getPendingQueueCount(): number {
  return readQueue().length;
}

/**
 * Safely drains queued registrations to Google Sheets using idempotency keys
 * so retries NEVER create duplicate spreadsheet rows.
 */
export async function flushPendingQueue(): Promise<{
  synced: number;
  remaining: number;
}> {
  if (!isSheetsConfigured()) {
    return { synced: 0, remaining: readQueue().length };
  }

  const items = readQueue();
  if (items.length === 0) return { synced: 0, remaining: 0 };

  const remaining: QueuedRegistration[] = [];
  let synced = 0;

  for (const item of items) {
    const res = await insertRegistrationInSheet(item.data, item.idempotencyKey);
    if (res.ok || res.code === "DUPLICATE_REGISTRATION") {
      synced++;
    } else {
      remaining.push({ ...item, attempts: item.attempts + 1 });
    }
  }

  writeQueue(remaining);
  return { synced, remaining: remaining.length };
}
