"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

export type CartProduct = {
  productId?: string;
  variantSize?: string;
  inStock?: boolean;
  slug: string;
  name: string;
  price: string;
  image: string;
  alt: string;
  href: string;
};

export type CartItem = CartProduct & {
  quantity: number;
};

type CartState = {
  items: CartItem[];
  ready: boolean;
};

type CartItemReference = Pick<CartProduct, "productId" | "variantSize" | "slug">;

type CartAction =
  | { type: "ADD_ITEM"; product: CartProduct; quantity?: number }
  | { type: "REMOVE_ITEM"; item: CartItemReference }
  | { type: "SET_QUANTITY"; item: CartItemReference; quantity: number }
  | { type: "INCREMENT"; item: CartItemReference }
  | { type: "DECREMENT"; item: CartItemReference }
  | { type: "CLEAR_CART" }
  | { type: "HYDRATE"; items: CartItem[] };

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isHydrated: boolean;
  addItem: (product: CartProduct, quantity?: number) => void;
  removeItem: (item: CartItemReference) => void;
  setQuantity: (item: CartItemReference, quantity: number) => void;
  increment: (item: CartItemReference) => void;
  decrement: (item: CartItemReference) => void;
  clearCart: () => void;
  getItemQuantity: (item: CartItemReference) => number;
};

const STORAGE_KEY = "zenlora-cart";

const CartContext = createContext<CartContextValue | null>(null);

function itemKey(item: CartItemReference) {
  return item.productId
    ? `${item.productId}:${item.variantSize?.trim().toLowerCase() ?? ""}`
    : item.slug;
}

function parsePrice(price: string) {
  const value = Number(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return { items: action.items, ready: true };

    case "ADD_ITEM": {
      const quantity = Math.max(1, action.quantity ?? 1);
      const existing = state.items.find(
        (item) => itemKey(item) === itemKey(action.product),
      );

      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            itemKey(item) === itemKey(action.product)
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          ),
        };
      }

      return {
        ...state,
        items: [...state.items, { ...action.product, quantity }],
      };
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => itemKey(item) !== itemKey(action.item)),
      };

    case "SET_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => itemKey(item) !== itemKey(action.item)),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          itemKey(item) === itemKey(action.item)
            ? { ...item, quantity: action.quantity }
            : item,
        ),
      };
    }

    case "INCREMENT":
      return {
        ...state,
        items: state.items.map((item) =>
          itemKey(item) === itemKey(action.item)
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      };

    case "DECREMENT":
      return {
        ...state,
        items: state.items
          .map((item) =>
            itemKey(item) === itemKey(action.item)
              ? { ...item, quantity: item.quantity - 1 }
              : item,
          )
          .filter((item) => item.quantity > 0),
      };

    case "CLEAR_CART":
      return { ...state, items: [] };

    default:
      return state;
  }
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is CartItem => {
      if (!item || typeof item !== "object") return false;
      const candidate = item as Partial<CartItem>;
      return (
        typeof candidate.slug === "string" &&
        typeof candidate.name === "string" &&
        typeof candidate.price === "string" &&
        typeof candidate.image === "string" &&
        typeof candidate.alt === "string" &&
        typeof candidate.href === "string" &&
        typeof candidate.quantity === "number" &&
        candidate.quantity > 0
      );
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    ready: false,
  });

  useEffect(() => {
    startTransition(() => {
      dispatch({ type: "HYDRATE", items: readStoredCart() });
    });
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Keep the cart usable in memory when browser storage is unavailable.
    }
  }, [state.items, state.ready]);

  const addItem = useCallback((product: CartProduct, quantity = 1) => {
    dispatch({ type: "ADD_ITEM", product, quantity });
  }, []);

  const removeItem = useCallback((item: CartItemReference) => {
    dispatch({ type: "REMOVE_ITEM", item });
  }, []);

  const setQuantity = useCallback((item: CartItemReference, quantity: number) => {
    dispatch({ type: "SET_QUANTITY", item, quantity });
  }, []);

  const increment = useCallback((item: CartItemReference) => {
    dispatch({ type: "INCREMENT", item });
  }, []);

  const decrement = useCallback((item: CartItemReference) => {
    dispatch({ type: "DECREMENT", item });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const getItemQuantity = useCallback(
    (item: CartItemReference) =>
      state.items.find((candidate) => itemKey(candidate) === itemKey(item))?.quantity ?? 0,
    [state.items],
  );

  const itemCount = useMemo(
    () => state.items.reduce((total, item) => total + item.quantity, 0),
    [state.items],
  );

  const subtotal = useMemo(
    () =>
      state.items.reduce(
        (total, item) => total + parsePrice(item.price) * item.quantity,
        0,
      ),
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      itemCount,
      subtotal,
      isHydrated: state.ready,
      addItem,
      removeItem,
      setQuantity,
      increment,
      decrement,
      clearCart,
      getItemQuantity,
    }),
    [
      state.items,
      state.ready,
      itemCount,
      subtotal,
      addItem,
      removeItem,
      setQuantity,
      increment,
      decrement,
      clearCart,
      getItemQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}

export function formatCartMoney(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}
