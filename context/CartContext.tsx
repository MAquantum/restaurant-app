"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  servingSize: string | null;
  preparationTime: number;
};

type CartContextType = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

const GUEST_STORAGE_KEY = "amaans-kitchen-cart-guest";

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const pathname = usePathname();

  /*
   * Get the currently logged-in user.
   */
  useEffect(() => {
    let cancelled = false;
  
    async function loadCurrentUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });
  
        if (cancelled) return;
  
        if (!response.ok) {
          setUserId(null);
          setAuthChecked(true);
          return;
        }
  
        const data = await response.json();
  
        if (data.success && data.user?.id) {
          setUserId(data.user.id);
        } else {
          setUserId(null);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Failed to load current user:",
            error
          );
          setUserId(null);
        }
      } finally {
        if (!cancelled) {
          setAuthChecked(true);
        }
      }
    }
  
    loadCurrentUser();
  
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  /*
   * Each user gets their own cart.
   */
  const storageKey = userId
    ? `amaans-kitchen-cart-${userId}`
    : GUEST_STORAGE_KEY;

  /*
   * Load the cart belonging to the current user.
   */
  useEffect(() => {
    if (!authChecked) return;
  
    // Clear the previous account's cart from React state
    // before loading the new account's cart.
    setItems([]);
  
    try {
      const savedCart = localStorage.getItem(storageKey);
  
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
  
        if (Array.isArray(parsedCart)) {
          setItems(parsedCart);
        }
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
    } finally {
      setMounted(true);
    }
  }, [storageKey, authChecked]);

  /*
   * Save the current user's cart.
   */
  useEffect(() => {
    if (!mounted || !authChecked) return;

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(items)
      );
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [items, storageKey, mounted, authChecked]);

  function addToCart(
    item: Omit<CartItem, "quantity">
  ) {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return currentItems.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
              }
            : cartItem
        );
      }

      return [
        ...currentItems,
        {
          ...item,
          quantity: 1,
        },
      ];
    });
  }

  function removeFromCart(id: string) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== id)
    );
  }

  function updateQuantity(
    id: string,
    quantity: number
  ) {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity,
            }
          : item
      )
    );
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.price * item.quantity,
        0
      ),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}