import Razorpay from "razorpay";
import crypto from "crypto";

/**
 * Lazily constructed so importing this module doesn't crash at build time
 * if the env vars aren't set yet (e.g. during `next build` in CI before
 * secrets are configured) — it only throws when someone actually tries to
 * create an order without keys present, which is a much clearer error.
 */
function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay isn't configured — set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env file. " +
        "Get test keys from the Razorpay Dashboard under Settings → API Keys."
    );
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export async function createRazorpayOrder(amountPaise: number, receipt: string) {
  const client = getRazorpayClient();
  return client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt,
  });
}

/**
 * Verifies that a payment callback actually came from Razorpay and wasn't
 * forged client-side. Razorpay signs order_id + payment_id with your key
 * secret using HMAC-SHA256; we recompute that signature server-side and
 * compare. This check is the entire security boundary of the payment flow
 * — never trust "payment succeeded" from the client without it.
 */
export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  // Constant-time comparison — a naive `===` here would leak timing
  // information an attacker could theoretically use to guess the
  // signature byte-by-byte.
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(signature);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
