import { describe, expect, it } from "vitest";

import cartReducer, {
  addToCart,
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from "./cartSlice";

describe("cartSlice", () => {
  it("adds a product to the cart", () => {
    const state = cartReducer(
      undefined,
      addToCart({
        productId: "product-1",
      }),
    );

    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual({
      productId: "product-1",
      quantity: 1,
    });
  });

  it("increases quantity when adding an existing product", () => {
    let state = cartReducer(
      undefined,
      addToCart({
        productId: "product-1",
        quantity: 2,
      }),
    );

    state = cartReducer(
      state,
      addToCart({
        productId: "product-1",
      }),
    );

    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(3);
  });

  it("increases and decreases product quantity", () => {
    let state = cartReducer(
      undefined,
      addToCart({
        productId: "product-1",
        quantity: 2,
      }),
    );

    state = cartReducer(state, increaseQuantity("product-1"));

    expect(state.items[0].quantity).toBe(3);

    state = cartReducer(state, decreaseQuantity("product-1"));

    expect(state.items[0].quantity).toBe(2);
  });

  it("removes a product from the cart", () => {
    let state = cartReducer(
      undefined,
      addToCart({
        productId: "product-1",
      }),
    );

    state = cartReducer(state, removeFromCart("product-1"));

    expect(state.items).toHaveLength(0);
  });

  it("removes a product when its quantity decreases to zero", () => {
    let state = cartReducer(
      undefined,
      addToCart({
        productId: "product-1",
      }),
    );

    state = cartReducer(state, decreaseQuantity("product-1"));

    expect(state.items).toHaveLength(0);
  });

  it("clears the cart", () => {
    let state = cartReducer(
      undefined,
      addToCart({
        productId: "product-1",
      }),
    );

    state = cartReducer(state, clearCart());

    expect(state.items).toHaveLength(0);
  });
});
