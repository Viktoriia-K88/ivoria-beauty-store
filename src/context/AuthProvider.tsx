import { useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";

import { auth } from "../config/firebase";
import {
  clearCart,
  setCartItems,
  type CartItem,
} from "../features/cart/cartSlice";
import {
  clearFavorites,
  setFavoriteIds,
} from "../features/favorites/favoritesSlice";
import { store } from "../store/store";
import { AuthContext } from "./AuthContext";

type AuthProviderProps = {
  children: ReactNode;
};

function loadCart(uid: string): CartItem[] {
  try {
    const savedCart = localStorage.getItem(`ivoria:cart:${uid}`);

    if (!savedCart) {
      return [];
    }

    const parsedCart: unknown = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) {
      return [];
    }

    return parsedCart.filter(
      (item): item is CartItem =>
        typeof item?.productId === "string" &&
        item.productId.trim().length > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function loadFavorites(uid: string): string[] {
  try {
    const savedFavorites = localStorage.getItem(`ivoria:favorites:${uid}`);

    if (!savedFavorites) {
      return [];
    }

    const parsedFavorites: unknown = JSON.parse(savedFavorites);

    if (!Array.isArray(parsedFavorites)) {
      return [];
    }

    return [
      ...new Set(
        parsedFavorites.filter(
          (id): id is string => typeof id === "string" && id.trim().length > 0,
        ),
      ),
    ];
  } catch {
    return [];
  }
}

type UserStorageState = {
  cart: CartItem[];
  favorites: string[];
};

function saveUserState(uid: string, state: UserStorageState) {
  try {
    localStorage.setItem(`ivoria:cart:${uid}`, JSON.stringify(state.cart));

    localStorage.setItem(
      `ivoria:favorites:${uid}`,
      JSON.stringify(state.favorites),
    );
  } catch {
    // ігнорувати помилки  LocalStorage
  }
}

function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const uid = user?.uid;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    // Видалити старий глобальний запис зі сховища
    try {
      localStorage.removeItem("ivoria-store");
    } catch {
      // ігнорувати помилки  LocalStorage
    }

    if (!uid) {
      store.dispatch(clearCart());
      store.dispatch(clearFavorites());

      return;
    }

    const cartItems = loadCart(uid);
    const favoriteIds = loadFavorites(uid);

    store.dispatch(setCartItems(cartItems));
    store.dispatch(setFavoriteIds(favoriteIds));

    const unsubscribeStore = store.subscribe(() => {
      const state = store.getState();

      saveUserState(uid, {
        cart: state.cart.items,
        favorites: state.favorites.items,
      });
    });

    return unsubscribeStore;
  }, [uid, isAuthLoading]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
