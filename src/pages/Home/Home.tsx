import { useEffect, useState } from "react";

import AboutSection from "../../components/AboutSection/AboutSection";
import CategorySection from "../../components/CategorySection/CategorySection";
import Hero from "../../components/Hero/Hero";
import JustInSection from "../../components/JustInSection/JustInSection";
import NewArrivals from "../../components/NewArrivals/NewArrivals";
import SaleSection from "../../components/SaleSection/SaleSection";
import WhyIvoriaSection from "../../components/WhyIvoriaSection/WhyIvoriaSection";

import { getHomeProducts } from "../../services/productsApi";
import type { HomeProducts } from "../../services/productsApi";

const initialHomeProducts: HomeProducts = {
  featuredProducts: [],
  saleProducts: [],
  freshPicks: [],
};

function Home() {
  const [homeProducts, setHomeProducts] =
    useState<HomeProducts>(initialHomeProducts);

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHomeProducts() {
      try {
        setIsLoading(true);
        setHasError(false);

        const data = await getHomeProducts(controller.signal);

        setHomeProducts(data);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setHasError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadHomeProducts();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <main>
      <Hero />
      <CategorySection />

      <NewArrivals
        products={homeProducts.featuredProducts}
        isLoading={isLoading}
        hasError={hasError}
      />

      <SaleSection
        products={homeProducts.saleProducts}
        isLoading={isLoading}
        hasError={hasError}
      />

      <JustInSection
        products={homeProducts.freshPicks}
        isLoading={isLoading}
        hasError={hasError}
      />

      <WhyIvoriaSection />
      <AboutSection />
    </main>
  );
}

export default Home;
