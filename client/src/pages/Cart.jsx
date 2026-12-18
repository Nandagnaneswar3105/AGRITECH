import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../services/api';

const Cart = () => {
  const { cart, updateQuantity, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  const items = cart?.items || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Your Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-emerald-100 p-12 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-emerald-600 mx-auto" />
          <p className="font-bold text-slate-800 text-lg">Your AgriTech cart is empty</p>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-bold"
          >
            Explore Marketplace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            {items.map((item) => {
              const p = item.product;
              if (!p) return null;
              const isDeal =
                p.deal?.isActive &&
                p.deal?.expiryDate &&
                new Date(p.deal.expiryDate) > new Date();
              const price = isDeal ? p.deal.discountedPrice : p.pricePerKg;

              return (
                <div
                  key={p._id}
                  className="bg-white rounded-2xl border border-emerald-100 p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        p.images?.[0]
                          ? resolveImageUrl(p.images[0])
                          : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'
                      }
                      alt={p.name}
                      className="w-20 h-20 rounded-xl object-cover"
                    />
                    <div>
                      <Link
                        to={`/marketplace/${p._id}`}
                        className="font-bold text-slate-900 hover:text-[#166534]"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Farmer: {p.farmer?.fullName} ({p.district})
                      </p>
                      <p className="text-sm font-extrabold text-[#166534] mt-1">
                        ₹{price} / {p.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-slate-200 rounded-xl">
                      <button
                        type="button"
                        onClick={() => updateQuantity(p._id, Math.max(1, item.quantity - 1))}
                        className="px-2.5 py-1 font-bold"
                      >
                        -
                      </button>
                      <span className="px-2.5 text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(p._id, item.quantity + 1)}
                        className="px-2.5 py-1 font-bold"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(p._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl border border-emerald-100 p-6 h-fit space-y-4">
            <h2 className="font-bold text-lg text-slate-900">Order Summary</h2>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Items Subtotal</span>
              <span className="font-bold text-slate-900">₹{subtotal}</span>
            </div>
            <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl">
              Tip: Apply code <strong>AGRI5</strong> at checkout for 5% off orders ₹500+.
            </p>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
