import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FileBlobStore } from "./blob";
import { FileKV } from "./kv";
import { finishAccountDeletion, isBeingDeleted, startAccountDeletion, sweepDeletions } from "./accountDeletion";
import type { Account } from "./auth";

let dir: string;
let kv: FileKV;
let blobs: FileBlobStore;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "comimo-deletion-"));
  kv = new FileKV(dir);
  blobs = new FileBlobStore(join(dir, "blobs"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(dir, { recursive: true, force: true });
});

const account = { id: "acc1" } as Account;

describe("account deletion", () => {
  it("is not being deleted until it is started", async () => {
    expect(await isBeingDeleted("acc1", kv)).toBe(false);
    await startAccountDeletion(account, kv);
    expect(await isBeingDeleted("acc1", kv)).toBe(true);
  });

  it("finishing clears the mark, even for an account with nothing left", async () => {
    await startAccountDeletion(account, kv);
    await finishAccountDeletion("acc1", kv, blobs);
    expect(await isBeingDeleted("acc1", kv)).toBe(false);
    expect(await kv.hgetall("deletions:pending")).toEqual({});
  });

  it("sweeps every pending deletion", async () => {
    await startAccountDeletion(account, kv);
    await startAccountDeletion({ id: "acc2" } as Account, kv);
    expect(await sweepDeletions(kv, blobs)).toEqual({ finished: 2, failed: 0 });
    expect(await isBeingDeleted("acc1", kv)).toBe(false);
    expect(await isBeingDeleted("acc2", kv)).toBe(false);
  });

  it("reports nothing to do when no deletion is pending", async () => {
    expect(await sweepDeletions(kv, blobs)).toEqual({ finished: 0, failed: 0 });
  });
});
