// On the local Supabase stack, Google sign-in goes through Mockatoo, a mock
// OAuth provider created by `npx -y @mockatoo/mockatoo@0.3.0 supabase init --providers google`
// (run by `pnpm database#start`).
// Hosted projects (production) keep the real provider.

export const usesLocalSupabase: boolean = (() => {
  const supabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseURL) {
    return false;
  }
  try {
    const { hostname } = new URL(supabaseURL);
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
})();

export function toSupabaseProvider<T extends string>(
  provider: T
): T | 'custom:mockatoo-google' {
  if (provider === 'google' && usesLocalSupabase) {
    return 'custom:mockatoo-google';
  }
  return provider;
}

export function isMockedProvider(provider: string): boolean {
  return provider === 'google' && usesLocalSupabase;
}
