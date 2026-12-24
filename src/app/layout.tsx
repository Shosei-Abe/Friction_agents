import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import "./globals.css";
import { clerkEnabled } from "@/lib/clerk-config";

export const metadata: Metadata = {
  title: "Friction - Stop Impulse Buys",
  description: "Voice-enabled conversational AI shopping assistant for deliberate purchasing decisions (ElevenLabs + GPT-4). 1st Place, Budapest Local Event, ElevenLabs Worldwide Hackathon 2026.",
  keywords: ["impulse buying", "budgeting", "spending tracker", "subscriptions", "financial wellness"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <html lang="en">
      <body>{children}</body>
    </html>
  );

  if (!clerkEnabled) {
    return content;
  }

  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#6366f1",
          colorBackground: "#12121a",
          colorInputBackground: "#1a1a25",
          colorInputText: "#f9fafb",
        },
      }}
    >
      {content}
    </ClerkProvider>
  );
}
