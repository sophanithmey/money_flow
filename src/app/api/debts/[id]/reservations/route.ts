import { NextRequest, NextResponse } from 'next/server';
import { reservationSchema } from '@/lib/debts/debt-schema';
import { createSupabaseServerClient } from '@/lib/supabase/server-client';

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: Context) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('debt_repayment_reservations')
    .select('*')
    .eq('debt_id', id)
    .order('due_date');

  if (error) {
    return NextResponse.json(
      { error: 'Unable to load reservations' },
      { status: 500 },
    );
  }

  return NextResponse.json({ data });
}

export async function POST(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = reservationSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { data: debt, error: debtError } = await supabase
    .from('debts')
    .select('id, currency, status')
    .eq('id', id)
    .single();

  if (debtError || !debt || debt.status !== 'active') {
    return NextResponse.json(
      { error: 'Active debt not found' },
      { status: 404 },
    );
  }

  if (debt.currency !== parsed.data.currency) {
    return NextResponse.json(
      { error: 'Currency must match debt' },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from('debt_repayment_reservations')
    .insert({
      user_id: user.id,
      debt_id: id,
      amount_minor: parsed.data.amountMinor,
      currency: parsed.data.currency,
      due_date: parsed.data.dueDate,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: 'Unable to create reservation' },
      { status: 400 },
    );
  }

  return NextResponse.json({ data }, { status: 201 });
}
