import { NextResponse } from "next/server";
import { perplexityClient } from "@/lib/perplexity";

export async function POST(req: Request) {
    let body: { productName?: unknown; price?: unknown };
    try { body = await req.json(); } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { productName, price } = body;
    if (typeof productName !== "string" || !productName.trim() ||
        typeof price !== "number" || !Number.isFinite(price) || price < 0) {
        return NextResponse.json(
            { error: "productName (string) and price (non-negative number) are required" },
            { status: 400 }
        );
    }
    if (!process.env.PERPLEXITY_API_KEY) {
        return NextResponse.json(
            { error: "Price analysis not configured: set PERPLEXITY_API_KEY", configured: false },
            { status: 503 }
        );
    }
    try {
        return NextResponse.json(await perplexityClient.analyzePrice(productName, price));
    } catch (error) {
        console.error("Analysis API Error:", error);
        return NextResponse.json({ error: "Price analysis failed" }, { status: 502 });
    }
}
