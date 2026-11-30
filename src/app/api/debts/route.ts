import { NextRequest, NextResponse } from 'next/server';

import { debtSchema } from '@/lib/debts/debt-schema';
import { createDebt, getDebts } from '@/lib/debts/debt-service';
import { createSupabaseServerClient } from '@/lib/supabase/server-client';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const direction = request.nextUrl.searchParams.get('direction');

    if (direction && direction !== 'borrowed' && direction !== 'lent') {
      return NextResponse.json({ error: 'Invalid direction' }, { status: 400 });
    }

    const debts = await getDebts(
      supabase,
      direction as 'borrowed' | 'lent' | undefined,
    );

    return NextResponse.json({ data: debts });
  } catch {
    return NextResponse.json(
      { error: 'Unable to load debts' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = debtSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const debt = await createDebt(supabase, user.id, parsed.data);

    return NextResponse.json({ data: debt }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/debts]', error);

    return NextResponse.json(
      {
        error: 'Unable to create debt',
        details:
          process.env.NODE_ENV === 'development'
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      { status: 500 },
    );
  }
}
