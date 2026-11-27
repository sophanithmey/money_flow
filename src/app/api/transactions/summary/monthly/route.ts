import { ok, fail, handleError } from "@/lib/api-response";
import { transactionService } from "@/services/transaction-service";
import { z } from "zod";

export const dynamic = "force-dynamic";

const MonthlyQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const { year } = MonthlyQuerySchema.parse(Object.fromEntries(url.searchParams));
    const summaries = await transactionService.getMonthlySummaries(year);
    return ok(summaries);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
