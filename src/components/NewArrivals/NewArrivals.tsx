import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import type { Product } from "../../types/product";

import Container from "../Container/Container";
import ProductCard from "../ProductCard/ProductCard";

type NewArrivalsProps = {
  products: Product[];
  isLoading: boolean;
  hasError: boolean;
};

function NewArrivals({ products, isLoading, hasError }: NewArrivalsProps) {
  return (
    <section className="pb-16 md:pb-20 xl:pb-28">
      <Container>
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10 md:mb-12">
          <div>
            <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.18em] text-text-secondary sm:text-[13px]">
              Curated
            </p>

            <h2 className="font-display text-[38px] leading-none font-medium sm:text-[44px] md:text-[54px] xl:text-[60px]">
              The beauty edit
            </h2>
          </div>

          <Link
            className="group hidden items-center gap-2 border-b border-text-primary pb-1 text-[11px] font-medium uppercase tracking-[0.12em] sm:flex"
            to="/shop"
          >
            View all
            <ArrowRight
              className="transition-transform duration-300 group-hover:translate-x-1"
              size={16}
              strokeWidth={1.2}
            />
          </Link>
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-10 lg:grid-cols-4 xl:gap-x-6 xl:gap-y-12">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index}>
                <div className="aspect-[4/5] animate-pulse bg-sage" />

                <div className="mt-4 h-3 w-1/3 animate-pulse bg-border" />

                <div className="mt-3 h-4 w-4/5 animate-pulse bg-border" />

                <div className="mt-3 h-4 w-1/4 animate-pulse bg-border" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && hasError && (
          <p className="text-[14px] text-text-secondary">
            Unable to load products.
          </p>
        )}

        {!isLoading && !hasError && products.length === 0 && (
          <p className="text-[14px] text-text-secondary">
            No products available.
          </p>
        )}

        {!isLoading && !hasError && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-10 lg:grid-cols-4 xl:gap-x-6 xl:gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <Link
          className="group mt-8 inline-flex items-center gap-2 border-b border-text-primary pb-1 text-[11px] font-medium uppercase tracking-[0.12em] sm:hidden"
          to="/shop"
        >
          View all
          <ArrowRight
            className="transition-transform duration-300 group-hover:translate-x-1"
            size={16}
            strokeWidth={1.2}
          />
        </Link>
      </Container>
    </section>
  );
}

export default NewArrivals;
