/*
  Global shopping cart state supporting both guest (localStorage) and logged-in (MongoDB) carts.

  | Package / Hook | Purpose |
  | createContext  | Creates the shared cart store for the app. |
  | useState       | Stores cart items, totals, and loading state. |
  | useEffect      | Reloads the cart whenever login status changes. |
  | useCallback    | Keeps `loadCart` stable so `useEffect` does not loop. |
  | cartAPI        | Syncs cart items with `/api/cart` for signed-in users. |
  | useAuth        | Checks whether the visitor is logged in or a guest. |
*/
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'ecobasket_guest_cart';

// Read the guest cart safely from browser localStorage.
const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    localStorage.removeItem(GUEST_CART_KEY);
    return [];
  }
};

// Calculate line totals, subtotal, and item count in the same shape returned by the backend.
const calculateGuestCart = (items) => {
  let subtotal = 0;
  let itemCount = 0;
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

// Provides cart data and add/update/remove/clear actions to child components.
export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  // Save guest cart changes to localStorage and React state together.
  const saveGuestCart = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    setCart(calculateGuestCart(items));
  };

  // Load the cart from MongoDB when logged in (merging any guest items) or from localStorage for guests.
  const loadCart = useCallback(async () => {
    if (isAuthenticated) {
      setCartLoading(true);
      try {
        // Merge any items added before login into the user's database cart.
        const guestItems = readGuestCart();
        if (guestItems.length > 0) {
          for (const gItem of guestItems) {
            try {
              await cartAPI.add(gItem.product._id, gItem.quantity);
            } catch {
              // Skip unavailable or out-of-stock guest items during merge.
            }
          }
          localStorage.removeItem(GUEST_CART_KEY);
        }

        const res = await cartAPI.get();
        setCart(res.data.data);
      } catch {
        setCart({ items: [], subtotal: 0, itemCount: 0 });
      } finally {
        setCartLoading(false);
      }
    } else {
      setCart(calculateGuestCart(readGuestCart()));
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Add a product to the cart while enforcing available stock limits.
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

  // Update an item's quantity, removing it if quantity drops to 0 or below.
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

  // Remove a single product from the cart.
  const removeItem = async (productId) => {
    if (isAuthenticated) {
      const res = await cartAPI.remove(productId);
      setCart(res.data.data);
      return;
    }

    const items = readGuestCart().filter((i) => i.product._id !== productId);
    saveGuestCart(items);
  };

  // Clear every item from storage and React state.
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
        refreshCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom hook for accessing CartContext safely inside components.
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
