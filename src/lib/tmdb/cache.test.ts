import { beforeEach, describe, expect, it, vi } from "bun:test";
import { cachedTmdb, clearTmdbCache } from "./cache";

describe("cachedTmdb", () => {
  beforeEach(() => clearTmdbCache());

  it("loads once for repeated and concurrent calls with the same key", async () => {
    const load = vi.fn().mockResolvedValue("a");
    const [first, second] = await Promise.all([
      cachedTmdb("k", load),
      cachedTmdb("k", load),
    ]);
    expect(first).toBe("a");
    expect(second).toBe("a");
    expect(await cachedTmdb("k", load)).toBe("a");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("keeps different keys apart", async () => {
    const load = vi.fn().mockImplementation(async () => "x");
    await cachedTmdb("k1", load);
    await cachedTmdb("k2", load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("reloads once the entry expired", async () => {
    const load = vi.fn().mockResolvedValue("a");
    let clock = 0;
    await cachedTmdb("k", load, () => clock);
    clock = 5 * 60 * 1000 + 1;
    await cachedTmdb("k", load, () => clock);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("does not cache failures", async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce("ok");
    await expect(cachedTmdb("k", load)).rejects.toThrow("boom");
    expect(await cachedTmdb("k", load)).toBe("ok");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("evicts the oldest entry past the size cap", async () => {
    const load = vi.fn().mockImplementation(async () => "v");
    for (let i = 0; i <= 300; i++) await cachedTmdb(`k${i}`, load);
    const calls = load.mock.calls.length;
    await cachedTmdb("k0", load); // evicted → reload
    expect(load.mock.calls.length).toBe(calls + 1);
  });
});
