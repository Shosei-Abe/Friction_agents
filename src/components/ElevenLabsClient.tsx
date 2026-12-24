// @ts-nocheck
"use client";
import { useEffect } from "react";

/**
 * ElevenLabs ConvAI voice widget. Renders only when
 * NEXT_PUBLIC_ELEVENLABS_AGENT_ID is configured; without it the app
 * falls back to the built-in Web Speech voice assistant
 * (DeliberateAssistant) instead of showing a broken empty widget.
 */
export function ElevenLabsClient() {
    const agentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;
    useEffect(() => {
        if (!agentId) return;
        const script = document.createElement("script");
        script.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
        script.async = true;
        script.type = "text/javascript";
        document.body.appendChild(script);
        script.onload = () => {
            const params = new URLSearchParams(window.location.search);
            if (params.get("triggerAgent") === "true") {
                const widget = document.querySelector("elevenlabs-convai");
                setTimeout(() => widget?.shadowRoot?.querySelector("button")?.click(), 2000);
            }
        };
        return () => { script.remove(); };
    }, [agentId]);
    if (!agentId) return null;
    return <elevenlabs-convai agent-id={agentId}></elevenlabs-convai>;
}
