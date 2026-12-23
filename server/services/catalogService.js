import {
  categoryConfigs,
  categoryNames,
  featuredBrands,
} from "../config/catalogConfig.js";

import {
  fetchChannel3Products,
  fetchChannel3ProductById,
} from "./channel3Service.js";

import {
  getProductKey,
  getUniqueProducts,
  interleaveProducts,
  isBrand,
  isSuitableProduct,
  matchesBrand,
  matchesProductType,
  normalizeProduct,
} from "../utils/productUtils.js";

const MIN_FILTER_RESULTS = 4;
const SALE_PRODUCTS_LIMIT = 4;
const FRESH_PICKS_LIMIT = 4;

// Зберегти тільки Promise запитів, які ще виконуються
const pendingRequests = new Map();

async function getPendingRequest(key, builder) {
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = builder();

  pendingRequests.set(key, promise);

  try {
    return await promise;
  } finally {
    pendingRequests.delete(key);
  }
}

function filterSuitableProducts(products, config) {
  return getUniqueProducts(
    products.filter((product) => isSuitableProduct(product, config)),
  );
}

function filterAllSuitableProducts(products) {
  const suitableProducts = products.filter((product) => {
    const config = categoryConfigs[product.catalogCategory];

    if (!config) return false;

    return isSuitableProduct(product, config);
  });

  return getUniqueProducts(suitableProducts);
}

async function buildCategoryCatalog(category) {
  const config = categoryConfigs[category];

  if (!config) return [];

  const productLists = await Promise.all(
    config.baseQueries.map(async (query) => {
      const rawProducts = await fetchChannel3Products(query);

      return rawProducts
        .map((product) => normalizeProduct(product, category))
        .filter((product) => isSuitableProduct(product, config));
    }),
  );

  return interleaveProducts(productLists);
}

export async function getCategoryCatalog(category) {
  const config = categoryConfigs[category];

  if (!config) return [];

  const products = await getPendingRequest(`category:${category}`, () =>
    buildCategoryCatalog(category),
  );

  return filterSuitableProducts(products, config);
}

export async function getTypeCatalog(category, type) {
  const config = categoryConfigs[category];
  const typeConfig = config?.types?.[type];

  if (!config || !typeConfig) {
    return getCategoryCatalog(category);
  }

  const baseProducts = await getCategoryCatalog(category);

  const localProducts = baseProducts.filter((product) =>
    matchesProductType(product, typeConfig),
  );

  if (localProducts.length >= MIN_FILTER_RESULTS) {
    return getUniqueProducts(localProducts);
  }

  const targetedProducts = await getPendingRequest(
    `type:${category}:${type}`,
    async () => {
      const rawProducts = await fetchChannel3Products(typeConfig.query);

      return rawProducts
        .map((product) => normalizeProduct(product, category))
        .filter((product) => isSuitableProduct(product, config))
        .filter((product) => matchesProductType(product, typeConfig));
    },
  );

  return getUniqueProducts([...localProducts, ...targetedProducts]);
}

export async function getBrandCatalog(category, brand) {
  const config = categoryConfigs[category];
  const brandConfig = config?.brands?.[brand];

  if (!config || !brandConfig) {
    return getCategoryCatalog(category);
  }

  const baseProducts = await getCategoryCatalog(category);

  const localProducts = baseProducts.filter((product) =>
    matchesBrand(product, brandConfig.aliases),
  );

  if (localProducts.length >= MIN_FILTER_RESULTS) {
    return getUniqueProducts(localProducts);
  }

  const targetedProducts = await getPendingRequest(
    `brand:${category}:${brand}`,
    async () => {
      const rawProducts = await fetchChannel3Products(
        `${brandConfig.query} ${config.searchTerm}`,
      );

      return rawProducts
        .map((product) => normalizeProduct(product, category))
        .filter((product) => isSuitableProduct(product, config))
        .filter((product) => matchesBrand(product, brandConfig.aliases));
    },
  );

  return getUniqueProducts([...localProducts, ...targetedProducts]);
}

export async function getRequestCatalog(category, type, brand) {
  if (category === "all") {
    return getAllProducts();
  }

  if (brand) {
    const brandProducts = await getBrandCatalog(category, brand);

    if (!type) return brandProducts;

    const typeConfig = categoryConfigs[category]?.types?.[type];

    if (!typeConfig) return brandProducts;

    return getUniqueProducts(
      brandProducts.filter((product) =>
        matchesProductType(product, typeConfig),
      ),
    );
  }

  if (type) {
    return getTypeCatalog(category, type);
  }

  return getCategoryCatalog(category);
}

async function buildAllProducts() {
  const categoryCatalogs = await Promise.all(
    categoryNames.map((category) => getCategoryCatalog(category)),
  );

  return interleaveProducts(categoryCatalogs);
}

export async function getAllProducts() {
  const products = await getPendingRequest("all-products", buildAllProducts);

  return filterAllSuitableProducts(products);
}

function buildFeaturedProducts(allProducts) {
  const featured = [];
  const usedProducts = new Set();

  for (const brand of featuredBrands) {
    const product = allProducts.find((item) => {
      const key = getProductKey(item);

      return !usedProducts.has(key) && isBrand(item, brand);
    });

    if (!product) continue;

    featured.push(product);
    usedProducts.add(getProductKey(product));

    if (featured.length === 8) return featured;
  }

  for (const product of allProducts) {
    const key = getProductKey(product);

    if (usedProducts.has(key)) continue;

    featured.push(product);
    usedProducts.add(key);

    if (featured.length === 8) break;
  }

  return featured;
}

function buildSaleProducts(allProducts) {
  return allProducts
    .filter(
      (product) =>
        product.compareAtPrice !== null &&
        product.compareAtPrice > product.price,
    )
    .slice(0, SALE_PRODUCTS_LIMIT);
}

function buildFreshPicks(allProducts, featuredProducts, saleProducts) {
  const excludedProducts = new Set(
    [...featuredProducts, ...saleProducts].map((product) =>
      getProductKey(product),
    ),
  );

  return allProducts
    .filter((product) => !excludedProducts.has(getProductKey(product)))
    .slice(0, FRESH_PICKS_LIMIT);
}

export async function getHomeProducts() {
  const allProducts = await getAllProducts();

  const featuredProducts = buildFeaturedProducts(allProducts);
  const saleProducts = buildSaleProducts(allProducts);

  const freshPicks = buildFreshPicks(
    allProducts,
    featuredProducts,
    saleProducts,
  );

  return {
    featuredProducts,
    saleProducts,
    freshPicks,
  };
}

export async function getFeaturedProducts() {
  const allProducts = await getAllProducts();

  return buildFeaturedProducts(allProducts);
}

export async function getSaleProducts() {
  const allProducts = await getAllProducts();

  return buildSaleProducts(allProducts);
}

export async function getFreshPicks() {
  const allProducts = await getAllProducts();

  const featuredProducts = buildFeaturedProducts(allProducts);
  const saleProducts = buildSaleProducts(allProducts);

  return buildFreshPicks(allProducts, featuredProducts, saleProducts);
}

export async function getProductById(productId, category) {
  if (category && category !== "all" && categoryConfigs[category]) {
    const products = await getCategoryCatalog(category);

    return products.find((product) => product.id === productId) || null;
  }

  const products = await getAllProducts();

  return products.find((product) => product.id === productId) || null;
}

export async function getProductsByIds(productIds) {
  if (!Array.isArray(productIds)) {
    return [];
  }

  // Видалити порожні та повторювані ID
  const uniqueIds = [
    ...new Set(
      productIds.filter((id) => typeof id === "string" && id.trim().length > 0),
    ),
  ];

  const products = await Promise.all(
    uniqueIds.map(async (productId) => {
      const data = await fetchChannel3ProductById(productId);

      // Channel3 може повернути 404, якщо товар недоступний
      if (!data) return null;

      const productData = data.product ?? data;

      return normalizeProduct(productData, null);
    }),
  );

  return products.filter(Boolean);
}
