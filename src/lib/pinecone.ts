import { Pinecone } from '@pinecone-database/pinecone';

/** Lazy + optional: importing this module must not crash builds/deploys
 * without PINECONE_API_KEY. Call getPinecone() only from code paths that
 * actually need the vector DB. */
export const pineconeEnabled = Boolean(process.env.PINECONE_API_KEY);
export const indexName = process.env.PINECONE_INDEX || 'friction-index';

let client: Pinecone | null = null;
export function getPinecone(): Pinecone {
    if (!process.env.PINECONE_API_KEY) throw new Error('PINECONE_API_KEY is not set');
    client ??= new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    return client;
}
/** @deprecated Prefer getPinecone(); kept for existing imports, may be null. */
export const pinecone = pineconeEnabled ? getPinecone() : null;
