import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'waroeng_rcm_cart_v1';
const TABLE_STORAGE_KEY = 'waroeng_rcm_table_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [tableSession, setTableSession] = useState(() => {
    try {
      const saved = localStorage.getItem(TABLE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [items]);

  useEffect(() => {
    try {
      if (tableSession) {
        localStorage.setItem(TABLE_STORAGE_KEY, JSON.stringify(tableSession));
      } else {
        localStorage.removeItem(TABLE_STORAGE_KEY);
      }
    } catch {
      // Abaikan jika storage penuh
    }
  }, [tableSession]);

  const addItem = (product, quantity = 1, notes = '') => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product_id === product.id && (item.notes || '') === (notes || '')
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: Number(product.price),
          image_url: product.image_url || '',
          quantity,
          notes: notes.trim(),
        },
      ];
    });
  };

  const updateQuantity = (index, quantity) => {
    if (quantity <= 0) {
      removeItem(index);
      return;
    }
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, quantity } : item))
    );
  };

  const updateItemNotes = (index, notes) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, notes } : item))
    );
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const clearTableSession = useCallback(() => {
    setTableSession(null);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        tableSession,
        setTableSession,
        clearTableSession,
        addItem,
        updateQuantity,
        updateItemNotes,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart harus digunakan di dalam CartProvider');
  return ctx;
}
