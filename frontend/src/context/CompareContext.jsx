// Import React Context and useState to manage the list of product IDs selected for side-by-side comparison.
import { createContext, useContext, useState } from 'react';

const CompareContext = createContext(null);
// localStorage key storing only product IDs; ComparePage fetches full product specs from /api/products/compare.
const COMPARE_STORAGE_KEY = 'ecobasket_compare_ids';

/**
 * Reads saved comparison product IDs safely from localStorage so malformed JSON never breaks the UI.
 */
const readCompareIds = () => {
  try {
    const saved = localStorage.getItem(COMPARE_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    localStorage.removeItem(COMPARE_STORAGE_KEY);
    return [];
  }
};

/**
 * CompareProvider shares the selected comparison IDs (maximum 4) across Navbar, ProductCard, ProductDetailsPage, and ComparePage.
 */
export const CompareProvider = ({ children }) => {
  // Initialize state from localStorage so comparison selections survive page reloads.
  const [compareIds, setCompareIds] = useState(readCompareIds);

  /**
   * Updates React state and localStorage together so the UI badge and saved list never drift out of sync.
   */
  const persist = (nextIds) => {
    setCompareIds(nextIds);
    localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(nextIds));
  };

  /**
   * Adds or removes a product ID from the comparison list, enforcing a maximum of 4 items.
   * Return value: { added, limitReached } so ProductCard/ComparePage can display an accurate toast message.
   */
  const toggleCompare = (productId) => {
    if (compareIds.includes(productId)) {
      persist(compareIds.filter((id) => id !== productId));
      return { added: false, limitReached: false };
    }
    if (compareIds.length >= 4) {
      return { added: false, limitReached: true };
    }
    persist([...compareIds, productId]);
    return { added: true, limitReached: false };
  };

  /**
   * Replaces the comparison list with deduplicated IDs capped at 4 (used by Homepage spotlight & ComparePage auto-pick).
   */
  const setCompareList = (ids) => {
    const unique = [...new Set(ids)].slice(0, 4);
    persist(unique);
  };

  /**
   * Removes one product ID from comparison.
   */
  const removeCompareId = (productId) => {
    persist(compareIds.filter((id) => id !== productId));
  };

  /**
   * Clears all products from the comparison list.
   */
  const clearCompare = () => {
    persist([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareIds,
        isInCompare: (id) => compareIds.includes(id),
        toggleCompare,
        setCompareList,
        removeCompareId,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

/**
 * Custom hook allowing components to read and update the comparison list.
 */
export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
};
