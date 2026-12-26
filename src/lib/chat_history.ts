export interface ChatMsg {
    role: 'system' | 'assistant' | 'user' | 'tool';
    content: string;
    status?: string;
    hasCode?: boolean;
    image?: string;
    engine?: string;
    iterations?: number;
    criticScore?: number;
    timestamp: Date;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Restores browser-persisted chat without trusting malformed data. */
export function parseStoredChat(raw: string | null): ChatMsg[] | null {
    if (raw === null) return null;
    try {
        const decoded: unknown = JSON.parse(raw);
        if (!Array.isArray(decoded)) return null;
        return decoded.flatMap((item: unknown): ChatMsg[] => {
            if (!isRecord(item)) return [];
            const { role, content, timestamp } = item;
            if (role !== "system" && role !== "assistant" && role !== "user" && role !== "tool") return [];
            if (typeof content !== "string" || (typeof timestamp !== "string" && typeof timestamp !== "number")) return [];
            const date = new Date(timestamp);
            if (!Number.isFinite(date.getTime())) return [];
            return [{
                role, content, timestamp: date,
                ...(typeof item.status === "string" ? { status: item.status } : {}),
                ...(typeof item.image === "string" ? { image: item.image } : {}),
                ...(typeof item.engine === "string" ? { engine: item.engine } : {}),
                ...(typeof item.hasCode === "boolean" ? { hasCode: item.hasCode } : {}),
                ...(typeof item.iterations === "number" ? { iterations: item.iterations } : {}),
                ...(typeof item.criticScore === "number" ? { criticScore: item.criticScore } : {}),
            }];
        });
    } catch {
        return null;
    }
}
