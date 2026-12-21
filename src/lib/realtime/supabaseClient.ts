import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;
let pendingAnonymousSignIn: Promise<string> | null = null;

function readSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !anonKey) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return readSupabaseConfig() !== null;
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (browserClient) return browserClient;

  const config = readSupabaseConfig();
  if (!config) return null;

  try {
    browserClient = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
    return browserClient;
  } catch {
    return null;
  }
}

export async function ensureAnonymousSession(client: SupabaseClient): Promise<string> {
  const { data: existing, error: sessionError } = await client.auth.getSession();
  if (!sessionError && existing.session?.user?.id) {
    await client.realtime.setAuth(existing.session.access_token);
    return existing.session.user.id;
  }

  if (!pendingAnonymousSignIn) {
    pendingAnonymousSignIn = client.auth
      .signInAnonymously()
      .then(async ({ data, error }) => {
        if (error || !data.session?.user?.id) {
          throw new Error(error?.message || "Anonymous sign-in is unavailable.");
        }
        await client.realtime.setAuth(data.session.access_token);
        return data.session.user.id;
      })
      .finally(() => {
        pendingAnonymousSignIn = null;
      });
  }

  return pendingAnonymousSignIn;
}

export type AuthenticatedClientResult =
  | { readonly ok: true; readonly client: SupabaseClient; readonly userId: string }
  | { readonly ok: false; readonly unconfigured: boolean; readonly error: string };

export async function resolveAuthenticatedClient(): Promise<AuthenticatedClientResult> {
  const client = getSupabaseBrowserClient();
  if (!client) {
    return { ok: false, unconfigured: true, error: "Supabase Realtime is not configured." };
  }
  try {
    const userId = await ensureAnonymousSession(client);
    return { ok: true, client, userId };
  } catch (err) {
    return {
      ok: false,
      unconfigured: false,
      error: err instanceof Error ? err.message : "Could not sign in anonymously.",
    };
  }
}
