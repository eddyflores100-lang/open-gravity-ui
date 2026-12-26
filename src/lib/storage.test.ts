import { beforeEach, describe, expect, it, vi } from 'vitest';

const fake = vi.hoisted(() => {
    const stored = new Map<string, string>();
    return { stored };
});

vi.mock('@upstash/redis', () => ({
    Redis: class {
        async get(key: string) { return fake.stored.get(key) ?? null; }
        async set(key: string, value: string) { fake.stored.set(key, value); }
        async del(key: string) { fake.stored.delete(key); }
        async keys(pattern: string) { const prefix = pattern.slice(0, -1); return [...fake.stored.keys()].filter(key => key.startsWith(prefix)); }
    }
}));

import { db } from './storage';

describe('typed collection persistence', () => {
    beforeEach(() => fake.stored.clear());

    it('round trips inserted data and updates fields without losing existing values', async () => {
        const collection = db.collection<{ name: string; count: number }>('test');
        const { id } = await collection.add({ name: 'demo', count: 1 });
        await collection.doc(id).update({ count: 2 });
        const result = await collection.doc(id).get();
        expect(result.exists).toBe(true);
        expect(result.data()).toMatchObject({ name: 'demo', count: 2 });
    });

    it('reports missing or malformed records without assuming data exists', async () => {
        const collection = db.collection<{ name: string }>('test');
        fake.stored.set('og:store:test:bad', '{invalid');
        expect((await collection.doc('missing').get()).data()).toBeNull();
        expect((await collection.doc('bad').get()).data()).toBeNull();
        expect((await collection.get()).docs[0].data()).toBeNull();
    });

    it('does not create records when updating an absent document', async () => {
        const collection = db.collection<{ name: string }>('test');
        await collection.doc('missing').update({ name: 'demo' });
        expect((await collection.get()).size).toBe(0);
    });
});
