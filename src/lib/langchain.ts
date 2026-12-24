import { OpenAIEmbeddings } from '@langchain/openai';
import { PineconeStore } from '@langchain/pinecone';
import { getPinecone, indexName } from './pinecone';

/** Optional RAG vector store; guarded so missing keys fail at call time
 * with a clear error, not at import/build time. */
export async function getVectorStore() {
    if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not set');
    const pineconeIndex = getPinecone().Index(indexName);
    return await PineconeStore.fromExistingIndex(
        new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY }),
        { pineconeIndex }
    );
}
