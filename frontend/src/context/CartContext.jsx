// Import React Context and hooks (useCallback memoizes loadCart so useEffect does not loop infinitely).
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
// Import cartAPI helpers (/api/cart endpoints) from frontend/src/services/api.js.
import { cartAPI } from '../services/api';
// Import useAuth so CartProvider knows whether the visitor is a guest or signed-in customer.
import { useAuth } from './AuthContext';

// CartContext supports two storage modes transparently:
// - Guests store cart items in browser localStorage (`ecobasket_guest_cart`).
// - Logged-in users store cart items in MongoDB via `/api/cart` (and merge guest items on login).
const CartContext = createContext(null);
// localStorage key used to persist a guest visitor's shopping cart across page refreshes.
const GUEST_CART_KEY = 'ecobasket_guest_cart';

/**
 * Reads and parses the guest cart array safely from browser localStorage.
 * Returns [] if empty or if stored JSON is corrupted.
 */
const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    localStorage.removeItem(GUEST_CART_KEY);
    return [];
  }
};

/**
 * Computes lineTotal, overall subtotal, and itemCount for a guest cart in the browser
 * (matching the exact { items, subtotal, itemCount } shape returned by backend cartController.js).
 */
const calculateGuestCart = (items) => {
  let subtotal = 0;
  let itemCount = 0;
  // Loop over every guest cart entry to calculate line totals and accumulate totals.
  const formatted = items.map((entry) => {
    const lineTotal = Number((entry.product.price * entry.quantity).toFixed(2));
    subtotal += lineTotal;
    itemCount += entry.quantity;
    return { ...entry, lineTotal };
  });
  return {
    items: formatted,
    subtotal: Number(subtotal.toFixed(2)),
    itemCount,
  };
};

/**
 * CartProvider wraps the app inside AuthProvider and exposes cart data and actions via useCart().
 */
export const CartProvider = ({ children }) => {
  // Subscribe to authentication state; whenever login state changes, the cart reloads automatically.
  const { isAuthenticated } = useAuth();
  // Holds { items, subtotal, itemCount } displayed by Navbar badge, CartPage, and CheckoutPage.
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  // Tracks whether the database cart is currently being fetched from /api/cart.
  const [cartLoading, setCartLoading] = useState(false);

  /**
   * Helper that saves updated guest items into localStorage and updates React cart state together.
   */
  const saveGuestCart = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    setCart(calculateGuestCart(items));
  };

  /**
   * Loads the cart from MongoDB (if logged in) or localStorage (if guest).
   * When a guest logs in, merges any guest items into the MongoDB cart first, then clears the guest copy.
   */
  const loadCart = useCallback(async () => {
    if (isAuthenticated) {
      setCartLoading(true);
      try {
        // Check if the user added items while browsing as a guest before logging in.
        const guestItems = readGuestCart();
        if (guestItems.length > 0) {
          // Send each guest item to POST /api/cart so it is saved in MongoDB.
          for (const gItem of guestItems) {
            try {
              await cartAPI.add(gItem.product._id, gItem.quantity);
            } catch {
              // Ignore out-of-stock or unavailable items during merge
            }
          }
          // Remove the temporary guest cart after merging so items are not duplicated on later logins.
          localStorage.removeItem(GUEST_CART_KEY);
        }

        // Fetch the authoritative populated cart from GET /api/cart.
        const res = await cartAPI.get();
        setCart(res.data.data);
      } catch {
        setCart({ items: [], subtotal: 0, itemCount: 0 });
      } finally {
        setCartLoading(false);
      }
    } else {
      // Guest users keep their cart locally in the browser until they sign in.
      setCart(calculateGuestCart(readGuestCart()));
    }
  }, [isAuthenticated]);

  // Run loadCart on startup and whenever isAuthenticated flips between false and true.
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  /**
   * Adds `quantity` units of `product` to the cart (MongoDB when signed in, localStorage for guests).
   * Checks stock limits in both modes and throws an Error if requested quantity exceeds stock.
   */
  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated) {
      const res = await cartAPI.add(product._id, quantity);
      setCart(res.data.data);
      return res.data;
    }

    const items = readGuestCart();
    const existingIndex = items.findIndex((i) => i.product._id === product._id);
    const nextQty =
      existingIndex > -1 ? items[existingIndex].quantity + quantity : quantity;

    if (nextQty > product.stock) {
      throw new Error(`Only ${product.stock} unit(s) available in stock.`);
    }

    if (existingIndex > -1) {
      items[existingIndex].quantity = nextQty;
    } else {
      items.push({ product, quantity });
    }

    saveGuestCart(items);
    return { message: `${product.name} added to cart.` };
  };

  /**
   * Updates the quantity of one cart item (a quantity <= 0 removes the item).
   * Called by +/- controls on CartPage.jsx.
   */
  const updateQuantity = async (productId, quantity) => {
    if (isAuthenticated) {
      const res = await cartAPI.update(productId, quantity);
      setCart(res.data.data);
      return;
    }

    const items = readGuestCart();
    const nextItems =
      quantity <= 0
        ? items.filter((i) => i.product._id !== productId)
        : items.map((i) => (i.product._id === productId ? { ...i, quantity } : i));

    saveGuestCart(nextItems);
  };

  /**
   * Removes a single product from the cart by its productId.
   */
  const removeItem = async (productId) => {
    if (isAuthenticated) {
      const res = await cartAPI.remove(productId);
      setCart(res.data.data);
      return;
    }

    const items = readGuestCart().filter((i) => i.product._id !== productId);
    saveGuestCart(items);
  };

  /**
   * Empties the entire cart (both in storage and in React state).
   */
  const clearCart = async () => {
    if (isAuthenticated) {
      await cartAPI.clear();
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setCart({ items: [], subtotal: 0, itemCount: 0 });
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        // Expose loadCart as refreshCart so CheckoutPage can reset the cart after order creation.
        refreshCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

/**
 * Custom hook allowing components (Navbar, ProductCard, CartPage, CheckoutPage) to read and modify the cart.
 */
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
