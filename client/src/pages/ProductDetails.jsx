import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  ShoppingCart,
  Star,
  Phone,
  MessageSquare,
  CheckCircle2,
  Calendar,
  Tag,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [farmerProfile, setFarmerProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const [enquiryText, setEnquiryText] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadProduct = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setFarmerProfile(data.farmerProfile);
      setReviews(data.reviews || []);
    } catch {
      toast.error('Product not found');
      navigate('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to contact the farmer');
    try {
      await api.post('/messages', {
        receiverId: product.farmer._id,
        productId: product._id,
        messageType: 'enquiry',
        content: enquiryText,
      });
      toast.success('Enquiry sent to farmer!');
      setEnquiryText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send enquiry');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to leave a review');
    try {
      const { data } = await api.post(`/products/${id}/reviews`, { rating, comment });
      toast.success('Review submitted!');
      setComment('');
      loadProduct();
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading || !product) {
    return (
      <div className="max-w-6xl mx-auto p-8">
        <div className="h-96 bg-emerald-50 rounded-3xl animate-pulse" />
      </div>
    );
  }

  const hasDeal =
    product.deal?.isActive &&
    product.deal?.expiryDate &&
    new Date(product.deal.expiryDate) > new Date();
  const effectivePrice = hasDeal ? product.deal.discountedPrice : product.pricePerKg;
  const imgSrc = product.images?.[0]
    ? resolveImageUrl(product.images[0])
    : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Marketplace
      </Link>

      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 bg-emerald-50">
          <img src={imgSrc} alt={product.name} className="w-full h-full min-h-[340px] object-cover" />
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#166534]">
                {product.categoryName}
              </span>
              {product.isOrganic && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#166534] text-white">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" /> Organic
                </span>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                {product.quality}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{product.name}</h1>

            <div className="flex items-center gap-4 text-sm text-slate-600">
              <span className="flex items-center gap-1 text-amber-600 font-semibold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.ratingsAverage || 'No ratings'} ({product.ratingsCount} reviews)
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-emerald-600" />
                {product.village ? `${product.village}, ` : ''}
                {product.district}, {product.state}
              </span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed pt-2">{product.description}</p>

            {hasDeal && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-800 text-xs font-bold">
                  <Tag className="w-4 h-4" />
                  <span>
                    {product.deal.dealType} • {product.deal.discountPercentage}% OFF
                  </span>
                </div>
                <span className="text-xs text-amber-700">
                  Valid till {new Date(product.deal.expiryDate).toLocaleDateString('en-IN')}
                </span>
              </div>
            )}

            <div className="pt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#166534]">₹{effectivePrice}</span>
              <span className="text-sm text-slate-500">/ {product.unit}</span>
              {hasDeal && product.deal.originalPrice && (
                <span className="text-base line-through text-slate-400">
                  ₹{product.deal.originalPrice}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-3 rounded-xl bg-[#F8FAF5] border border-emerald-100">
                <span className="text-slate-500 block">Available Stock</span>
                <span className="font-bold text-slate-800">
                  {product.availableQuantity} {product.unit} ({product.availabilityStatus})
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAF5] border border-emerald-100">
                <span className="text-slate-500 block flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Harvest Date
                </span>
                <span className="font-bold text-slate-800">
                  {new Date(product.harvestDate).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Add to Cart */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-slate-200 rounded-xl">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-lg font-bold text-slate-700"
              >
                -
              </button>
              <span className="px-3 text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.availableQuantity || 1, q + 1))
                }
                className="px-3.5 py-2 text-lg font-bold text-slate-700"
              >
                +
              </button>
            </div>
            <button
              type="button"
              disabled={product.availableQuantity <= 0}
              onClick={() => addToCart(product._id, quantity)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" /> Add to Cart
            </button>
            <button
              type="button"
              disabled={product.availableQuantity <= 0}
              onClick={async () => {
                const ok = await addToCart(product._id, quantity);
                if (ok) navigate('/checkout');
              }}
              className="py-3 px-5 rounded-xl bg-[#22C55E] hover:bg-emerald-500 text-[#052e16] font-bold text-sm disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Farmer Card & Direct Enquiry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-100 p-6 space-y-4">
          <h2 className="font-bold text-lg text-slate-900">Farmer Information</h2>
          <div>
            <p className="font-bold text-[#166534] text-base">{product.farmer?.fullName}</p>
            {farmerProfile && (
              <p className="text-xs text-slate-600 mt-0.5">
                {farmerProfile.farmName} • {farmerProfile.farmingType} ({farmerProfile.farmingExperience}{' '}
                yrs exp)
              </p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              {product.farmer?.village}, {product.farmer?.district}, {product.farmer?.state}
            </p>
          </div>

          {product.farmerContact?.showPhone && product.farmer?.mobile && (
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={`tel:${product.farmer.mobile}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-[#166534] text-xs font-bold border border-emerald-200"
              >
                <Phone className="w-3.5 h-3.5" /> {product.farmer.mobile}
              </a>
              {product.farmerContact?.whatsappConsent && (
                <a
                  href={`https://wa.me/91${product.farmer.mobile}?text=${encodeURIComponent(
                    `Hello ${product.farmer.fullName}, I am interested in "${product.name}" listed on AgriTech.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#22C55E] text-white text-xs font-bold"
                >
                  WhatsApp Farmer
                </a>
              )}
            </div>
          )}

          <form onSubmit={handleSendEnquiry} className="pt-4 border-t border-slate-100 space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Send Product Enquiry / Bulk Purchase Request
            </label>
            <textarea
              rows={3}
              required
              value={enquiryText}
              onChange={(e) => setEnquiryText(e.target.value)}
              placeholder="Ask about bulk discount, harvest freshness, or delivery..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold"
            >
              <MessageSquare className="w-4 h-4" /> Send Enquiry
            </button>
          </form>
        </div>

        {/* Customer Reviews */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-emerald-100 p-6 space-y-5">
          <h2 className="font-bold text-lg text-slate-900">Customer Reviews & Ratings</h2>

          <form onSubmit={handleSubmitReview} className="bg-[#F8FAF5] rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-700">Your Rating:</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with product quality and delivery..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold"
            >
              Submit Review
            </button>
          </form>

          <div className="space-y-3 divide-y divide-slate-100">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{rev.user?.fullName}</span>
                    <span className="text-xs font-semibold text-amber-600">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
