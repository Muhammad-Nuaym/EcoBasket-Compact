// Free-shipping threshold (₹999) and standard delivery charge (₹49) in Indian Rupees.
// These match the exact shipping rules enforced on the backend in orderController.js (`createOrder`).
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 49;

/**
 * Returns 0 when the cart is empty or reaches ₹999+, otherwise returns ₹49 shipping fee.
 * Used by CartPage.jsx and CheckoutPage.jsx.
 */
export const getShippingCost = (subtotal) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

/**
 * Formats a numeric Rupee amount using Indian number grouping (e.g., 1499 -> "₹1,499").
 * Shows decimals only when the number is not a whole integer.
 */
export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return (
    '₹' +
    num.toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
};
