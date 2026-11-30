import { z } from "zod";
import { ok, fail, handleError } from "@/lib/api-response";
import { CurrencyCodeSchema } from "@/lib/schemas";
import { safeToSpendService } from "@/services/safe-to-spend-server";

export const dynamic = "force-dynamic";

const UpdateReservesSchema = z.object({
  currency: CurrencyCodeSchema,
  plannedSavingsMinor: z.number().int().min(0),
  emergencyBufferMinor: z.number().int().min(0).default(0),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const currency = CurrencyCodeSchema.parse(
      url.searchParams.get("currency") ?? "USD",
    );
    const result = await safeToSpendService.getForUser(currency);
    return ok(result);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const input = UpdateReservesSchema.parse(body);
    const result = await safeToSpendService.upsertReserves(input);
    return ok(result);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
