import { createHmac } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";

type RateLimitResult = {
  allowed: boolean;
  retryAfter: number;
  unavailable: boolean;
};

export async function checkPublicRateLimit(
  req: Request,
  scope: "orders" | "track",
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const secret = process.env.CAFE_ADMIN_SECRET;
  const ip =
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();

  // Fail closed if trusted request identity or server secret is unavailable.
  if (!secret || secret.length < 32 || !ip) {
    console.error("public_rate_limit_configuration_unavailable");
    return { allowed: false, retryAfter: 0, unavailable: true };
  }

  const keyHash = createHmac("sha256", secret)
    .update(`${scope}:${ip}`)
    .digest("hex");

  try {
    const { data, error } = await supabaseAdmin().rpc(
      "consume_public_rate_limit",
      {
        p_key_hash: keyHash,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      }
    );

    if (error) throw error;

    const result = Array.isArray(data) ? data[0] : data;
    if (!result || typeof result.allowed !== "boolean") {
      throw new Error("Invalid rate limit RPC response");
    }

    return {
      allowed: result.allowed,
      retryAfter: Number(result.retry_after) || 0,
      unavailable: false,
    };
  } catch (error) {
    console.error("public_rate_limit_failed", error);
    return { allowed: false, retryAfter: 0, unavailable: true };
  }
}
