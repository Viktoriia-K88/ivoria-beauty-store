const CHANNEL3_API_URL = "https://api.trychannel3.com/v1/search";
const CHANNEL3_PRODUCT_API_URL = "https://api.trychannel3.com/v1/products";

const BEAUTY_CATEGORY_ID = "r7g";

export function isChannel3FetchEnabled() {
  return process.env.CHANNEL3_FETCH_ENABLED !== "false";
}

export function isChannel3ProductFetchEnabled() {
  return process.env.CHANNEL3_PRODUCT_FETCH_ENABLED === "true";
}

export async function fetchChannel3Products(query) {
  if (!isChannel3FetchEnabled()) {
    console.log(`Channel3 fetch blocked: "${query}"`);
    return [];
  }

  if (!process.env.CHANNEL3_API_KEY) {
    throw new Error("CHANNEL3_API_KEY is missing");
  }

  const response = await fetch(CHANNEL3_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.CHANNEL3_API_KEY,
    },
    body: JSON.stringify({
      query,
      limit: 30,
      filters: {
        category_ids: [BEAUTY_CATEGORY_ID],
        availability: ["InStock"],
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Channel3 request failed: ${response.status}`);
  }

  const data = await response.json();
  return data.products || [];
}

export async function fetchChannel3ProductById(productId) {
  if (!isChannel3ProductFetchEnabled()) {
    throw new Error("Channel3 product fetch is disabled");
  }

  if (!process.env.CHANNEL3_API_KEY) {
    throw new Error("CHANNEL3_API_KEY is missing");
  }

  const response = await fetch(
    `${CHANNEL3_PRODUCT_API_URL}/${encodeURIComponent(productId)}`,
    {
      method: "GET",
      headers: {
        "x-api-key": process.env.CHANNEL3_API_KEY,
      },
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Channel3 product request failed: ${response.status}`);
  }

  return response.json();
}
