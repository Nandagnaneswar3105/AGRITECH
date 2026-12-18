import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  CloudSun,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Sprout,
  Tag,
  TrendingUp,
  Tractor,
  Users,
  Phone,
  Mail,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import ThreeAgriGlobe from '../components/ThreeAgriGlobe';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [weather, setWeather] = useState(null);
  const [lands, setLands] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, dealRes, priceRes, weatherRes, landRes] = await Promise.allSettled([
          api.get('/products?limit=4'),
          api.get('/products?dealsOnly=true&limit=4'),
          api.get('/market/prices?limit=4'),
          api.get('/weather?state=Telangana&district=Hyderabad'),
          api.get('/lands'),
        ]);

        if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data.products || []);
        if (dealRes.status === 'fulfilled') setDeals(dealRes.value.data.products || []);
        if (priceRes.status === 'fulfilled') setMarketPrices(priceRes.value.data.prices || []);
        if (weatherRes.status === 'fulfilled') setWeather(weatherRes.value.data.weather || null);
        if (landRes.status === 'fulfilled') setLands((landRes.value.data.lands || []).slice(0, 3));
      } catch {
        // silent fallback
      }
    };
    loadHomeData();
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    toast.success('Thank you! Your inquiry has been noted. Registered users can also file tracked support tickets.');
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#166534] via-[#15803d] to-[#14532d] text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#22C55E_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-emerald-100">
              <Sprout className="w-4 h-4 text-[#22C55E]" />
              {t.hero.badge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
              {t.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-emerald-100 max-w-2xl leading-relaxed">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#22C55E] hover:bg-emerald-400 text-[#052e16] font-bold text-sm shadow-lg transition"
              >
                {t.hero.exploreMarketplace}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/ai/crop-disease"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm backdrop-blur transition"
              >
                {t.hero.getAiAssistance}
              </Link>
              <Link
                to="/register?role=farmer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#166534] hover:bg-emerald-50 font-bold text-sm transition"
              >
                {t.hero.joinFarmer}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-md bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-4 shadow-2xl">
              <ThreeAgriGlobe />
              <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-white/15">
                <div>
                  <p className="text-lg font-extrabold text-[#22C55E]">7 Roles</p>
                  <p className="text-[11px] text-emerald-100">Connected Ecosystem</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[#22C55E]">AI Vision</p>
                  <p className="text-[11px] text-emerald-100">Crop & Livestock</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[#22C55E]">Direct</p>
                  <p className="text-[11px] text-emerald-100">Farm-to-Buyer</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Agricultural Marketplace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
              Direct Farm Commerce
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {t.sections.marketplaceTitle}
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* 3. Today's Market Prices */}
      <section className="bg-white border-y border-emerald-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
                Mandi Price Intelligence
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {t.sections.pricesTitle}
              </h2>
            </div>
            <Link
              to="/market-prices"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
            >
              Compare All Mandis <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {marketPrices.map((mp) => {
              const diff = mp.modalPrice - mp.previousPrice;
              return (
                <div
                  key={mp._id}
                  className="rounded-2xl border border-emerald-100 bg-[#F8FAF5] p-5 hover:shadow-sm transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{mp.cropName}</h3>
                      <p className="text-xs text-slate-500">
                        {mp.marketName}, {mp.state}
                      </p>
                    </div>
                    <TrendingUp
                      className={`w-5 h-5 ${diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}
                    />
                  </div>
                  <p className="text-2xl font-extrabold text-[#166534] mt-3">
                    ₹{mp.modalPrice}
                    <span className="text-xs font-normal text-slate-500"> / Quintal</span>
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                    <span>Min: ₹{mp.minPrice}</span>
                    <span>Max: ₹{mp.maxPrice}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-3 pt-2 border-t border-emerald-100">
                    {mp.isDemoData ? 'Sample Reference Data' : mp.source}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4, 5, 6: AI Crop Disease, Animal Health & Seasonal Crop Recommendations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
            Intelligent Precision Farming
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            AI-Powered Crop, Livestock & Agronomy Assistance
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 4. AI Crop Disease Detection */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#166534] flex items-center justify-center mb-4">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{t.sections.cropDiseaseTitle}</h3>
            <p className="text-sm text-slate-600 mt-2 flex-1">
              Upload or capture a leaf photo, describe symptoms, and receive preliminary disease
              insights, organic/chemical guidance, and prevention tips.
            </p>
            <Link
              to="/ai/crop-disease"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#166534] hover:underline"
            >
              Analyze Crop Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 5. Animal Health Assistance */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{t.sections.animalHealthTitle}</h3>
            <p className="text-sm text-slate-600 mt-2 flex-1">
              Livestock triage support for cows, buffaloes, goats, sheep, and poultry with
              emergency warning flags and veterinary care guidance.
            </p>
            <Link
              to="/ai/animal-health"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#166534] hover:underline"
            >
              Check Livestock Health <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 6. Seasonal Crop Recommendations */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-6 shadow-xs flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center mb-4">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{t.sections.cropRecTitle}</h3>
            <p className="text-sm text-slate-600 mt-2 flex-1">
              Discover Kharif, Rabi, and Zaid crops matched to your district, soil type, water
              availability, and estimated yield and cost ranges.
            </p>
            <Link
              to="/ai/crop-recommendations"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#166534] hover:underline"
            >
              Get Crop Plan <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Weather Forecast Banner */}
      <section className="bg-gradient-to-r from-[#14532d] to-[#166534] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
              <CloudSun className="w-4 h-4" /> {t.sections.weatherTitle}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Agricultural Weather Alerts & 7-Day Field Advisories
            </h2>
            <p className="text-sm text-emerald-100">
              Know when to irrigate, postpone spraying due to wind/rain, or protect standing crops
              alongside long-term rainfall and climate risk trends.
            </p>
            <div className="pt-2">
              <Link
                to="/weather"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#22C55E] text-[#052e16] font-bold text-sm hover:bg-emerald-400 transition"
              >
                Open Weather & Climate Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {weather && (
              <div className="bg-white/10 border border-white/20 rounded-2xl p-5 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-emerald-200">
                      {weather.district}, {weather.state}
                    </p>
                    <p className="text-3xl font-extrabold mt-1">{weather.current?.temperature}°C</p>
                    <p className="text-sm text-emerald-100">{weather.current?.condition}</p>
                  </div>
                  <CloudSun className="w-12 h-12 text-[#22C55E]" />
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/15 text-xs">
                  <div>Humidity: {weather.current?.humidity}%</div>
                  <div>Rain: {weather.current?.rainfall} mm</div>
                  <div>Wind: {weather.current?.windSpeed} km/h</div>
                </div>
                {weather.isDemoData && (
                  <p className="text-[10px] text-amber-200 mt-2">
                    Sample reference weather (set OPENWEATHER_API_KEY for live feed)
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8. Available Agricultural Land */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
              Verified Farmland Leasing
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {t.sections.landTitle}
            </h2>
          </div>
          <Link
            to="/land-leasing"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
          >
            Browse All Land Listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {lands.map((land) => (
            <div
              key={land._id}
              className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-xs hover:shadow-md transition"
            >
              <img
                src={
                  land.images?.[0] ||
                  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'
                }
                alt={land.title}
                className="w-full h-44 object-cover"
              />
              <div className="p-5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#166534]">
                  {land.totalAcreage} Acres • {land.soilType}
                </span>
                <h3 className="font-bold text-slate-900 mt-2 line-clamp-1">{land.title}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  {land.district}, {land.state}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-extrabold text-[#166534]">
                    ₹{land.rentalPrice?.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-normal text-slate-500">{land.rentalPeriodUnit}</span>
                  </span>
                  <Link
                    to="/land-leasing"
                    className="text-xs font-bold text-[#166534] hover:underline"
                  >
                    Request Lease →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Special Agricultural Deals */}
      {deals.length > 0 && (
        <section className="bg-amber-50/60 border-y border-amber-100 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <Tag className="w-3.5 h-3.5" /> Limited Time Farm Offers
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {t.sections.dealsTitle}
                </h2>
              </div>
              <Link
                to="/marketplace?dealsOnly=true"
                className="text-sm font-semibold text-[#166534] hover:underline"
              >
                Explore All Deals →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {deals.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. How AgriTech Works + About Us */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
            Simple & Transparent
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {t.sections.howItWorks}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Users,
              step: '01',
              title: 'Role-Based Onboarding',
              desc: 'Register as a Farmer, Customer, Agri Shop, Juice Business, Goshala, or Landowner.',
            },
            {
              icon: BrainCircuit,
              step: '02',
              title: 'AI & Market Insights',
              desc: 'Diagnose crop/animal issues, check mandi rates, and get seasonal crop advice.',
            },
            {
              icon: Tractor,
              step: '03',
              title: 'Direct Trade & Leasing',
              desc: 'List produce or deals, lease fertile farmland, and message directly with consent.',
            },
            {
              icon: ShieldCheck,
              step: '04',
              title: 'Secure Orders & Payments',
              desc: 'Pay safely via Razorpay with server-verified signatures and live order tracking.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-emerald-100 p-6 relative shadow-xs"
              >
                <span className="text-xs font-extrabold text-emerald-600">STEP {item.step}</span>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#166534] flex items-center justify-center my-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. Testimonials */}
      <section className="bg-white border-y border-emerald-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center mb-10">
            {t.sections.testimonials}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Ramesh Reddy',
                role: 'Organic Farmer, Rangareddy',
                quote:
                  'Comparing Bowenpally and nearby mandi prices helped me price my organic turmeric fairly and connect directly with wholesale shops.',
              },
              {
                name: 'FreshPress Juice Co.',
                role: 'Juice Business, Vijayawada',
                quote:
                  'We source bulk carbide-free Banganapalli mangoes directly from Krishna district orchards using AgriTech Bulk Deals.',
              },
              {
                name: 'Suresh Kulkarni',
                role: 'Landowner, Zaheerabad',
                quote:
                  'Listing our 10-acre drip-irrigated plot brought verified lease requests from experienced vegetable farmers within days.',
              },
            ].map((tst, i) => (
              <div key={i} className="bg-[#F8FAF5] rounded-2xl border border-emerald-100 p-6">
                <p className="text-sm text-slate-700 italic leading-relaxed">“{tst.quote}”</p>
                <div className="mt-4 pt-3 border-t border-emerald-100">
                  <p className="font-bold text-sm text-[#166534]">{tst.name}</p>
                  <p className="text-xs text-slate-500">{tst.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Contact Section */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-[#166534] text-white p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-extrabold">{t.sections.contactTitle}</h2>
              <p className="text-sm text-emerald-100 mt-2">
                Reach out for farmer onboarding help, mandi data inquiries, or business partnerships.
              </p>
            </div>
            <div className="space-y-4 mt-8 text-sm">
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#22C55E]" /> +91 1800-425-AGRI
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#22C55E]" /> support@agritech.in
              </p>
              <p className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#22C55E]" /> Hyderabad, Telangana, India
              </p>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="lg:col-span-7 p-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#166534]"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#166534]"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
              <textarea
                rows={4}
                required
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#166534]"
                placeholder="How can we help you?"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-semibold text-sm transition"
            >
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Home;
