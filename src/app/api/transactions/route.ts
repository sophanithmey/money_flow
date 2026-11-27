import { ok, fail, handleError } from "@/lib/api-response";
import { transactionService } from "@/services/transaction-service";
import { CreateTransactionSchema, TransactionFiltersSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawParams = Object.fromEntries(url.searchParams);
    const filters = TransactionFiltersSchema.parse(rawParams);
    const result = await transactionService.list(filters);
    return ok(result);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = CreateTransactionSchema.parse(body);
    const transaction = await transactionService.create(input);
    return ok(transaction, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
