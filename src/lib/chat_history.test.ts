import { describe, expect, it } from "vitest";
import { parseStoredChat } from "./chat_history";

describe("stored chat", () => {
    it("restores valid dates and known optional fields", () => {
        const item = { role: "assistant", content: "hello", timestamp: "2026-01-01T00:00:00.000Z", hasCode: true, engine: "test" };
        expect(parseStoredChat(JSON.stringify([item]))).toEqual([{ ...item, timestamp: new Date(item.timestamp) }]);
    });
    it("does not crash on malformed storage", () => {
        for (const malformed of [null, "{bad", "null", "{}"]) {
            expect(parseStoredChat(malformed)).toBeNull();
        }
        expect(parseStoredChat("[]")).toEqual([]);
    });
    it("filters invalid entries while preserving valid ones", () => {
        const valid = { role: "user", content: "ok", timestamp: 0 };
        expect(parseStoredChat(JSON.stringify([null, { ...valid, role: "other" }, { ...valid, timestamp: "bad" }, valid]))).toEqual([{ ...valid, timestamp: new Date(0) }]);
    });
});
