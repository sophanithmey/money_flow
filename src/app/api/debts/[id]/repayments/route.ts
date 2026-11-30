
import { NextRequest, NextResponse } from "next/server";

import { repaymentSchema } from "@/lib/debts/debt-schema";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

type Context = {
  params: Promise<{ id: string }>;
};

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function getRpcErrorResponse(message: string) {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("exceeds outstanding") ||
    normalized.includes("invalid amount") ||
    normalized.includes("currency") ||
    normalized.includes("cancelled") ||
    normalized.includes("invalid payment date")
  ) {
    return jsonError(message, 400);
  }

  if (
    normalized.includes("not found") ||
    normalized.includes("does not exist")
  ) {
    return jsonError("Debt not found", 404);
  }

  if (
    normalized.includes("idempotency") ||
    normalized.includes("duplicate")
  ) {
    return jsonError(
      "This repayment has already been processed or conflicts with an earlier request.",
      409,
    );
  }

  return jsonError("Unable to record repayment", 500);
}

export async function POST(
  request: NextRequest,
  context: Context,
) {
  try {
    const { id } = await context.params;

    // Validate route parameter.
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(id)) {
      return jsonError("Invalid debt ID", 400);
    }

    const supabase = await createSupabaseServerClient();

    // Authenticate the current user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return jsonError("Unauthorized", 401);
    }

    // Parse and validate request body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON request body", 400);
    }

    const parsed = repaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const input = parsed.data;

    // Execute the atomic database operation.
    const { data, error } = await supabase.rpc(
      "record_debt_repayment",
      {
        p_debt_id: id,
        p_amount_minor: input.amountMinor,
        p_currency: input.currency,
        p_payment_date: input.paymentDate,
        p_payment_method_id: input.paymentMethodId ?? null,
        p_category_id: input.categoryId ?? null,
        p_note: input.note ?? "",
        p_idempotency_key: input.idempotencyKey,
      },
    );

    if (error) {
      console.error("Debt repayment RPC failed:", {
        code: error.code,
        message: error.message,
      });

      return getRpcErrorResponse(error.message || "");
    }

    return NextResponse.json(
      { data },
      { status: 200 },
    );
  } catch (error) {
    console.error("Debt repayment API error:", error);

    return jsonError("Unable to process repayment", 500);
  }
}
