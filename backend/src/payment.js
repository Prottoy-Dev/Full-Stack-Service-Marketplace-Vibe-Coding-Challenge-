/**
 * Mock payment gateway — simulates a sandbox payment processor.
 *
 * The brief asks for "a mock payment gateway integration operating inside
 * a sandbox/test environment", not a real Stripe/PayPal integration — so
 * this is built as a self-contained simulator rather than wiring up a real
 * third-party account, removing an external dependency that would add
 * setup time and failure risk under a tight deadline.
 *
 * To make it behave like a genuine sandbox (not just "always succeeds"),
 * it follows the same convention real payment sandboxes use: certain test
 * card numbers deterministically simulate specific outcomes.
 */

const TEST_CARDS = {
  "4242424242424242": "approved",
  "4000000000000002": "declined",
  "4000000000009995": "insufficient_funds",
};

export function processMockPayment({ cardNumber, amount }) {
  const outcome = TEST_CARDS[cardNumber] || "approved"; // unknown test cards default to approved

  const paymentRef = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  if (outcome === "approved") {
    return {
      success: true,
      status: "paid",
      paymentRef,
      message: `Sandbox payment of ৳${amount} approved.`,
    };
  }

  return {
    success: false,
    status: "failed",
    paymentRef,
    message:
      outcome === "declined"
        ? "Sandbox payment declined by test card."
        : "Sandbox payment failed: insufficient funds (test card).",
  };
}
