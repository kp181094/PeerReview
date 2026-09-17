"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load the payment provider. Check your connection and try again."));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

export default function CheckoutButton({
  tier,
  label,
  userName,
  userEmail,
}: {
  tier: "LIFETIME";
  label: string;
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setLoading(true);
    setError(null);
    try {
      await loadRazorpayScript();

      const orderRes = await fetch("/api/billing/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) {
        setError(order.error ?? "Couldn't start checkout.");
        setLoading(false);
        return;
      }

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "PeerReview",
        description: `${order.planName} plan, one-time payment`,
        order_id: order.orderId,
        prefill: { name: userName, email: userEmail },
        theme: { color: "#8B5CF6" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verifyRes.ok) {
            router.push("/dashboard?upgraded=1");
            router.refresh();
          } else {
            const data = await verifyRes.json();
            setError(data.error ?? "Payment succeeded but verification failed — contact support.");
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong starting checkout.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full bg-accent-gradient text-bg px-4 py-2.5 rounded-full font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Opening checkout…" : label}
      </button>
      {error && <p className="text-del text-xs mt-2">{error}</p>}
    </div>
  );
}
