import { ok, fail, handleError } from "@/lib/api-response";
import {
  BudgetMonthQuerySchema,
  CreateBudgetSchema,
} from "@/lib/schemas/budget";
import { budgetService } from "@/services/budget-service";

export const dynamic = "force-dynamic";

function currentMonth() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}`;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = BudgetMonthQuerySchema.parse({
      month: url.searchParams.get("month") ?? currentMonth(),
      currency: url.searchParams.get("currency") ?? "USD",
    });
    return ok(await budgetService.getOverview(query.month, query.currency));
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = CreateBudgetSchema.parse(await request.json());
    return ok(await budgetService.create(input), { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return fail("unauthorized", "Authentication required", 401);
      }
      if (error.message === "CATEGORY_NOT_FOUND") {
        return fail("invalid_category", "Expense category not found", 400);
      }
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return fail("conflict", "A budget already exists for this month and category", 409);
    }
    return handleError(error);
  }
}
