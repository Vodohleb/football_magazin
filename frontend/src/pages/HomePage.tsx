import { BrandMarquee } from "@/components/home/BrandMarquee";
import { CategoriesShowcase } from "@/components/home/CategoriesShowcase";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { Newsletter } from "@/components/home/Newsletter";

export function HomePage() {
  return (
    <>
      <Hero />
      <BrandMarquee />
      <CategoriesShowcase />
      <FeaturedProducts />
      <Newsletter />
    </>
  );
}
