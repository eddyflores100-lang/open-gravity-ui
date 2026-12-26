import { describe, expect, it } from "vitest";
import { getErrorMessage, isErrorNamed } from "./error_utils";

describe("unknown thrown values", () => {
    it("preserves useful error messages", () => {
        expect(getErrorMessage(new Error("failed"))).toBe("failed");
        expect(getErrorMessage({ message: "remote failure" })).toBe("remote failure");
    });
    it("uses a fallback rather than stringifying arbitrary data", () => {
        expect(getErrorMessage(null)).toBe("Unknown error");
        expect(getErrorMessage({ message: 42 }, "failure")).toBe("failure");
        expect(getErrorMessage("arbitrary data")).toBe("Unknown error");
        expect(getErrorMessage({ message: "" }, "failure")).toBe("failure");
    });
    it("recognizes named errors without casting", () => {
        expect(isErrorNamed({ name: "AbortError" }, "AbortError")).toBe(true);
        expect(isErrorNamed(null, "AbortError")).toBe(false);
        expect(isErrorNamed({ name: 1 }, "AbortError")).toBe(false);
    });
});
