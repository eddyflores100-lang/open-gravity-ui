/** Extract a string message from an arbitrary thrown value without stringifying arbitrary data. */
export function getErrorMessage(error: unknown, fallback = "Unknown error"): string {
    if (typeof error === "object" && error !== null && "message" in error) {
        const message = error.message;
        if (typeof message === "string" && message) return message;
    }
    return fallback;
}

export function isErrorNamed(error: unknown, name: string): boolean {
    return typeof error === "object" && error !== null && "name" in error && error.name === name;
}
