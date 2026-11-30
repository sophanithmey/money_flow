import { ok, fail, handleError } from "@/lib/api-response";
import { CreateSubscriptionSchema } from "@/lib/schemas/subscription";
import { subscriptionService } from "@/services/subscription-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await subscriptionService.list();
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
    const input = CreateSubscriptionSchema.parse(body);
    const created = await subscriptionService.create(input);
    return ok(created, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
