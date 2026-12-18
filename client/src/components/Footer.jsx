import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#14532d] text-emerald-50 pt-14 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-emerald-800">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#22C55E] flex items-center justify-center text-white">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold">AgriTech</span>
            </div>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              Connecting Indian farmers, buyers, agricultural shops, juice businesses, goshalas, and
              landowners on one transparent digital agriculture platform.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li><Link to="/marketplace" className="hover:text-white">Agricultural Marketplace</Link></li>
              <li><Link to="/market-prices" className="hover:text-white">Mandi Market Prices</Link></li>
              <li><Link to="/land-leasing" className="hover:text-white">Agricultural Land Leasing</Link></li>
              <li><Link to="/weather" className="hover:text-white">Weather & Climate</Link></li>
              <li><Link to="/risk-prediction" className="hover:text-white">Risk & Market Forecast</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">AI Farming Tools</h4>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li><Link to="/ai/crop-disease" className="hover:text-white">Crop Disease Detection</Link></li>
              <li><Link to="/ai/animal-health" className="hover:text-white">Animal Health Assistant</Link></li>
              <li><Link to="/ai/crop-recommendations" className="hover:text-white">Seasonal Crop Advisor</Link></li>
              <li><Link to="/complaints" className="hover:text-white">Support & Complaints</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#22C55E]" /> +91 1800-425-AGRI (Support)</li>
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#22C55E]" /> support@agritech.in</li>
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 text-[#22C55E] mt-0.5" /> AgriTech Innovation Hub, Madhapur, Hyderabad, Telangana</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-200/75 gap-3">
          <p>© {new Date().getFullYear()} AgriTech – Smart Digital Agriculture Platform. All rights reserved.</p>
          <p>AI diagnostics & market forecasts are advisory estimates, not guaranteed facts.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
