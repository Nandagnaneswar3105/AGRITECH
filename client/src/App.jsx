import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';

import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import ProductDetails from './pages/ProductDetails';
import MarketPrices from './pages/MarketPrices';
import Weather from './pages/Weather';
import CropDiagnosis from './pages/CropDiagnosis';
import AnimalDiagnosis from './pages/AnimalDiagnosis';
import CropRecommendations from './pages/CropRecommendations';
import RiskPrediction from './pages/RiskPrediction';
import LandLeasing from './pages/LandLeasing';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Messages from './pages/Messages';
import Complaints from './pages/Complaints';

import FarmerDashboard from './pages/dashboards/FarmerDashboard';
import BuyerDashboard from './pages/dashboards/BuyerDashboard';
import LandownerDashboard from './pages/dashboards/LandownerDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Toaster position="top-right" />
            <Routes>
              {/* Public & Shared Navigation Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/marketplace/:id" element={<ProductDetails />} />
                <Route path="/market-prices" element={<MarketPrices />} />
                <Route path="/weather" element={<Weather />} />
                <Route path="/ai/crop-disease" element={<CropDiagnosis />} />
                <Route path="/ai/animal-health" element={<AnimalDiagnosis />} />
                <Route path="/ai/crop-recommendations" element={<CropRecommendations />} />
                <Route path="/risk-prediction" element={<RiskPrediction />} />
                <Route path="/land-leasing" element={<LandLeasing />} />

                <Route
                  path="/cart"
                  element={
                    <ProtectedRoute>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/messages"
                  element={
                    <ProtectedRoute>
                      <Messages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/complaints"
                  element={
                    <ProtectedRoute>
                      <Complaints />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Role Dashboards */}
              <Route
                path="/dashboard/farmer/*"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <FarmerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/buyer/*"
                element={
                  <ProtectedRoute
                    allowedRoles={['customer', 'agricultural_shop', 'juice_business', 'goshala']}
                  >
                    <BuyerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/landowner/*"
                element={
                  <ProtectedRoute allowedRoles={['landowner']}>
                    <LandownerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
