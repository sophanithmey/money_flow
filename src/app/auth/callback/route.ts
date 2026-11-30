import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server-client';
import { createSupabaseAdminClient } from '@/lib/supabase/admin-client';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const [{ count: catCount }, { count: pmCount }] = await Promise.all([
        supabase
          .from('categories')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', data.user.id),
        supabase
          .from('payment_methods')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', data.user.id),
      ]);

      if ((catCount ?? 0) === 0 && (pmCount ?? 0) === 0) {
        const admin = createSupabaseAdminClient();
        await admin.rpc('seed_default_data', { p_user_id: data.user.id });
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
}
