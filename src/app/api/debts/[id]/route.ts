
import { NextRequest, NextResponse } from "next/server";
import { getDebtById, getRepayments } from "@/lib/debts/debt-service";
import { createSupabaseServerClient } from '@/lib/supabase/server-client';

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  context: Context,
) {
  try {
    const { id } = await context.params;

    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const debt = await getDebtById(supabase, id);
    const repayments = await getRepayments(supabase, id);

    return NextResponse.json({
      data: { debt, repayments },
    });
  } catch {
    return NextResponse.json(
      { error: "Debt not found" },
      { status: 404 },
    );
  }
}
