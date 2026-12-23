/*
  Shared INR currency formatting and shipping fee helpers (matching backend order rules).

  | Export                  | Purpose |
  | FREE_SHIPPING_THRESHOLD | Minimum subtotal (₹999) for free delivery. |
  | SHIPPING_FEE            | Standard delivery fee (₹49) below the threshold. |
  | getShippingCost         | Calculates delivery fee for a given subtotal. |
  | formatINR               | Formats numbers using Indian Rupee grouping (e.g., ₹1,499). |
*/
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 49;

// Return ₹0 for empty carts or orders at/above ₹999, otherwise return ₹49.
export const getShippingCost = (subtotal) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

// Format a number as INR and hide decimals for whole amounts.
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
