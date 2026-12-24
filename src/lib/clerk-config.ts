// Clerk is optional at build/deploy time: when the publishable key is not
// configured (e.g. a fresh Vercel project without env vars), the app renders
// without auth instead of crashing during prerender. Set
// NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (and CLERK_SECRET_KEY) to enable auth.
export const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
);
