import { Link } from "react-router-dom";
import { formatPrice, isLow, isSoldOut } from "../lib/money.js";
import { ProductImage } from "./ui.jsx";

export default function ProductCard({ product }) {
  const soldOut = isSoldOut(product);
  return (
    <Link to={`/products/${product.id}`} className="group block">
      <div className="relative overflow-hidden rounded-lg">
        <ProductImage
          src={product.imageUrl}
          alt={`${product.name}, ${product.color}`}
          className="aspect-[4/5] w-full transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {(soldOut || isLow(product)) && (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]">
            {soldOut ? "Sold out" : "Low stock"}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div>
          <h3 className="text-base leading-snug underline-offset-4 group-hover:underline">{product.name}</h3>
          <p className="text-sm text-[var(--muted)]">{product.color}</p>
        </div>
        <p className="font-display font-bold">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
