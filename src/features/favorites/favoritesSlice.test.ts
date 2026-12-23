import { describe, expect, it } from "vitest";

import favoritesReducer, {
  clearFavorites,
  toggleFavorite,
} from "./favoritesSlice";

describe("favoritesSlice", () => {
  it("adds and removes a favorite product", () => {
    let state = favoritesReducer(undefined, toggleFavorite("product-1"));

    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toBe("product-1");

    state = favoritesReducer(state, toggleFavorite("product-1"));

    expect(state.items).toHaveLength(0);
  });

  it("adds different products without duplicates", () => {
    let state = favoritesReducer(undefined, toggleFavorite("product-1"));

    state = favoritesReducer(state, toggleFavorite("product-2"));

    expect(state.items).toEqual(["product-1", "product-2"]);
  });

  it("clears all favorite products", () => {
    let state = favoritesReducer(undefined, toggleFavorite("product-1"));

    state = favoritesReducer(state, clearFavorites());

    expect(state.items).toHaveLength(0);
  });
});
