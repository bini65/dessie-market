
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

// ================= PRODUCT TYPES =================

export type Product = {
  id: string;
  name_en: string;
  name_am?: string;
  price: number;
  image_urls?: string[];
  shop_name?: string;
  category?: string;
};

export type CartItem = Product & {
  quantity: number;
};

// ================= CONTEXT TYPE =================

type CartContextType = {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, amount: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
};

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

// ================= CART PROVIDER =================

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // LOAD CART FROM LOCAL STORAGE
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("dessie-market-cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          setCart(parsedCart);
        }
      }
    } catch (error) {
      console.error("Error loading cart:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // SAVE CART AUTOMATICALLY
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        "dessie-market-cart",
        JSON.stringify(cart)
      );
    } catch (error) {
      console.error("Error saving cart:", error);
    }
  }, [cart, isLoaded]);

  // ADD PRODUCT
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existingItem = prev.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  // REMOVE PRODUCT
  const removeFromCart = (id: string) => {
    setCart((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  // UPDATE QUANTITY
  const updateQuantity = (id: string, amount: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const newQuantity = item.quantity + amount;

        return {
          ...item,
          quantity: Math.max(1, newQuantity),
        };
      })
    );
  };

  // CLEAR CART
  const clearCart = () => {
    setCart([]);
  };

  // TOTAL PRICE
  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  // TOTAL PRODUCT QUANTITY
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ================= CUSTOM CART HOOK =================

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within a CartProvider"
    );
  }

  return context;
}
