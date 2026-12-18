import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Tag, Sprout } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  'All',
  'Fruits',
  'Vegetables',
  'Grains',
  'Pulses',
  'Millets',
  'Spices',
  'Dairy Products',
  'Flowers',
  'Seeds',
  'Organic Products',
  'Other Agricultural Products',
];

const Marketplace = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    state: '',
    district: '',
    minPrice: '',
    maxPrice: '',
    organic: false,
    dealsOnly: searchParams.get('dealsOnly') === 'true',
    sort: 'newest',
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { ...filters, limit: 24 };
      if (!params.organic) delete params.organic;
      if (!params.dealsOnly) delete params.dealsOnly;
      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
    } catch {
      toast.error('Failed to load marketplace products');
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/users/wishlist');
      setWishlistIds((data.wishlist || []).map((w) => w._id || w));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filters.category, filters.sort, filters.organic, filters.dealsOnly]);

  useEffect(() => {
    fetchWishlist();
  }, [user?._id]);

  const handleToggleWishlist = async (productId) => {
    if (!user) {
      return toast.error('Please login to save products to your wishlist');
    }
    try {
      const { data } = await api.post(`/users/wishlist/${productId}`);
      setWishlistIds((data.wishlist || []).map((w) => w._id || w));
      toast.success(data.wishlisted ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Agricultural Marketplace
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Buy fresh crops, grains, spices, millets, and organic farm produce directly from farmers
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, dealsOnly: !f.dealsOnly }))}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              filters.dealsOnly
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
            }`}
          >
            <Tag className="w-3.5 h-3.5" /> Special Deals
          </button>
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, organic: !f.organic }))}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              filters.organic
                ? 'bg-[#166534] text-white border-[#166534]'
                : 'bg-white text-[#166534] border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" /> Organic Only
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-4 mb-6 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search tomatoes, rice, turmeric..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#166534]"
            />
          </div>
          <input
            type="text"
            value={filters.state}
            onChange={(e) => setFilters({ ...filters, state: e.target.value })}
            placeholder="State (e.g. Telangana)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={filters.district}
            onChange={(e) => setFilters({ ...filters, district: e.target.value })}
            placeholder="District"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              placeholder="Min ₹"
              className="w-1/2 rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
            />
            <input
              type="number"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              placeholder="Max ₹"
              className="w-1/2 rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="flex-1 rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <button
              type="button"
              onClick={fetchProducts}
              className="px-4 py-2 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532d] inline-flex items-center gap-1"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilters({ ...filters, category: cat })}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                filters.category === cat
                  ? 'bg-[#166534] text-white'
                  : 'bg-[#F8FAF5] text-slate-700 hover:bg-emerald-50 border border-emerald-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-emerald-50 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-100 p-12 text-center">
          <p className="text-lg font-bold text-slate-800">No matching agricultural products found</p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your filters or searching for another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              onToggleWishlist={handleToggleWishlist}
              isWishlisted={wishlistIds.includes(p._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
