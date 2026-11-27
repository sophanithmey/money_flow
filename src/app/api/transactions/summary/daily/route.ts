import { ok, fail, handleError } from "@/lib/api-response";
import { transactionService } from "@/services/transaction-service";
import { z } from "zod";
import { todayISO } from "@/lib/date";

export const dynamic = "force-dynamic";

const DailyQuerySchema = z.object({
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const { dateFrom, dateTo } = DailyQuerySchema.parse(
      Object.fromEntries(url.searchParams),
    );
    const today = todayISO();
    const from = dateFrom ?? today;
    const to = dateTo ?? today;
    const summaries = await transactionService.getDailySummaries(from, to);
    return ok(summaries);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
