import { ok, fail, handleError } from "@/lib/api-response";
import { ConfirmSubscriptionPaymentSchema } from "@/lib/schemas/subscription";
import { subscriptionService } from "@/services/subscription-service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const input = ConfirmSubscriptionPaymentSchema.parse(body);
    const result = await subscriptionService.confirmPayment(id, input);
    return ok(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return fail("unauthorized", "Authentication required", 401);
      }
      if (error.message === "NOT_FOUND") {
        return fail("not_found", "Subscription not found", 404);
      }
      if (error.message === "ALREADY_CONFIRMED") {
        return fail(
          "conflict",
          "Payment for this billing period was already confirmed",
          409,
        );
      }
      if (error.message === "SUBSCRIPTION_INACTIVE") {
        return fail(
          "bad_request",
          "Cannot confirm payment for an archived or cancelled subscription",
          400,
        );
      }
    }
    return handleError(error);
  }
}
