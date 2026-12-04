"use client";

import Image from "next/image";
import { useState } from "react";

const products = [
  {
    name: "Vitamin C Serum",
    image: "/images/vitamin-c-serum.jpeg",
    alt: "Varna Naturals Vitamin C Serum bottle among botanical leaves and flowers",
  },
  {
    name: "Cleanser",
    image: "/images/cleanser-warm-travertine.png",
    alt: "Varna Naturals Cleanser pump bottle on warm stone",
  },
  {
    name: "Aloe Vera Gel",
    image: "/images/aloe-vera-gel.png",
    alt: "Varna Naturals Aloe Vera Gel packaging",
  },
  {
    name: "Body Butter",
    image: "/images/body-butter-amber-jar.png",
    alt: "Varna Naturals Body Butter in an amber jar",
  },
  {
    name: "Anti-Dandruff Shampoo",
    image: "/images/anti-dandruff-shampoo.png",
    alt: "Varna Naturals Anti-Dandruff Shampoo packaging",
  },
  {
    name: "Foot Crack Cream",
    image: "/images/foot-crack-cream.png",
    alt: "Varna Naturals Foot Crack Cream packaging",
  },
  {
    name: "Ubtan Powder",
    image: "/images/ubtan-powder-pouch.png",
    alt: "Varna Naturals Ubtan Powder pouch",
  },
] as const;

export default function ProductGallery({ email }: { email: string }) {
  const [product, setProduct] = useState<(typeof products)[number]>(products[0]);
  const enquiry = "mailto:" + email + "?subject=" + encodeURIComponent("Varna Naturals enquiry: " + product.name);

  return (
    <section className="products shell" id="products" aria-labelledby="products-title">
      <div className="products-intro" data-reveal>
        <p className="eyebrow">The Varna collection</p>
        <h2 id="products-title">Natural skincare by Varna</h2>
        <p>Explore our skincare range and ask us about product details or availability.</p>
        <a className="text-link" href={enquiry}>
          Ask about {product.name} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <figure className="product-figure" id="product-preview" data-reveal>
        <div className="product-image">
          <Image
            key={product.image}
            src={product.image}
            alt={product.alt}
            fill
            sizes="(min-width: 1360px) 570px, (min-width: 768px) 46vw, calc(100vw - 40px)"
          />
        </div>
        <figcaption className="product-caption" aria-live="polite">{product.name}</figcaption>
      </figure>
      <div className="product-options product-picker" role="group" aria-label="Choose a product">
        {products.map((option) => (
          <button
            type="button"
            key={option.name}
            aria-pressed={product === option}
            aria-controls="product-preview"
            onClick={() => setProduct(option)}
          >
            <span className="product-thumbnail">
              <Image
                src={option.image}
                alt=""
                fill
                sizes="(min-width: 1100px) 160px, 52px"
              />
            </span>
            <span>{option.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
