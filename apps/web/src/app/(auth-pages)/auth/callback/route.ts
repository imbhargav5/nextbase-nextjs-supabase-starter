import { createServerClient } from '@supabase/ssr';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next');

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    try {
      await supabase.auth.exchangeCodeForSession(code);
    } catch (error) {
      console.error('Failed to exchange code for session: ', error);
    }
  }

  revalidatePath('/', 'layout');

  const fallbackUrl = new URL('/dashboard', requestUrl.origin);
  let redirectTo = fallbackUrl;

  // Only allow relative paths that resolve to this application. Checking the
  // parsed origin also blocks URL parser normalization of backslash variants.
  if (next?.startsWith('/') && !next.startsWith('//')) {
    try {
      const candidate = new URL(next, requestUrl.origin);

      if (candidate.origin === requestUrl.origin) {
        redirectTo = candidate;
      }
    } catch {
      // Keep the safe dashboard fallback for malformed redirect values.
    }
  }

  return NextResponse.redirect(redirectTo);
}
