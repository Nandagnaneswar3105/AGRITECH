import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, MapPin, Star, Tag, CheckCircle2 } from 'lucide-react';
import { resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product, onToggleWishlist, isWishlisted }) => {
  const { addToCart } = useCart();

  const hasActiveDeal =
    product.deal?.isActive &&
    product.deal?.expiryDate &&
    new Date(product.deal.expiryDate) > new Date();

  const displayPrice = hasActiveDeal ? product.deal.discountedPrice : product.pricePerKg;
  const fallbackImg =
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80';
  const imgSrc = product.images?.[0] ? resolveImageUrl(product.images[0]) : fallbackImg;

  return (
    <div className="bg-white rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col">
      <div className="relative h-48 bg-emerald-50 overflow-hidden">
        <Link to={`/marketplace/${product._id}`}>
          <img
            src={imgSrc}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition duration-300"
          />
        </Link>
        {product.isOrganic && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#166534] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3 h-3 text-[#22C55E]" /> Organic
          </span>
        )}
        {hasActiveDeal && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
            <Tag className="w-3 h-3" /> {product.deal.discountPercentage}% OFF • {product.deal.dealType}
          </span>
        )}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(product._id)}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow text-slate-600"
            aria-label="Toggle wishlist"
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
            />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold mb-1">
          <span>{product.categoryName}</span>
          <span className="flex items-center gap-1 text-amber-600">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.ratingsAverage || 'New'} ({product.ratingsCount || 0})
          </span>
        </div>

        <Link
          to={`/marketplace/${product._id}`}
          className="font-bold text-slate-900 hover:text-[#166534] line-clamp-1 text-base"
        >
          {product.name}
        </Link>

        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          {product.village ? `${product.village}, ` : ''}
          {product.district}, {product.state}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between border-t border-slate-100">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-[#166534]">₹{displayPrice}</span>
              <span className="text-xs text-slate-500">/ {product.unit}</span>
              {hasActiveDeal && product.deal.originalPrice && (
                <span className="text-xs line-through text-slate-400">
                  ₹{product.deal.originalPrice}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Stock: {product.availableQuantity} {product.unit} •{' '}
              <span
                className={
                  product.availabilityStatus === 'Out of Stock'
                    ? 'text-red-600 font-semibold'
                    : 'text-emerald-700 font-medium'
                }
              >
                {product.availabilityStatus}
              </span>
            </p>
          </div>

          <button
            type="button"
            disabled={product.availableQuantity <= 0}
            onClick={() => addToCart(product._id, 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white text-xs font-semibold disabled:opacity-40 transition"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
