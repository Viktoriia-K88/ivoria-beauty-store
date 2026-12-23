import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type FavoritesState = {
  items: string[];
};

const initialState: FavoritesState = {
  items: [],
};

const favoritesSlice = createSlice({
  name: "favorites",

  initialState,

  reducers: {
    toggleFavorite(state, action: PayloadAction<string>) {
      const productId = action.payload;

      const index = state.items.indexOf(productId);

      if (index >= 0) {
        state.items.splice(index, 1);
        return;
      }

      state.items.push(productId);
    },

    clearFavorites(state) {
      state.items = [];
    },

    setFavoriteIds(state, action: PayloadAction<string[]>) {
      state.items = action.payload;
    },
  },
});

export const { toggleFavorite, clearFavorites, setFavoriteIds } =
  favoritesSlice.actions;

export default favoritesSlice.reducer;
