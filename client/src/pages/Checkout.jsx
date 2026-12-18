import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, CheckCircle2, XCircle, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const { user } = useAuth();
  const { cart, subtotal, fetchCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    addressLine: user?.address || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [discountCode, setDiscountCode] = useState('');
  const [processing, setProcessing] = useState(false);
  const [rzpConfig, setRzpConfig] = useState({ configured: false, mode: 'sandbox_demo' });
  const [sandboxModal, setSandboxModal] = useState(null);
  const [sandboxInstrument, setSandboxInstrument] = useState('UPI (GPay / PhonePe)');

  useEffect(() => {
    api
      .get('/payments/config')
      .then((res) => setRzpConfig(res.data))
      .catch(() => {});
  }, []);

  const items = cart?.items || [];
  const estimatedDiscount =
    discountCode.trim().toUpperCase() === 'AGRI5' && subtotal >= 500
      ? Math.round(subtotal * 0.05)
      : 0;
  const finalTotal = Math.max(1, subtotal - estimatedDiscount);

  const handleSandboxComplete = async (isSuccess) => {
    if (!sandboxModal) return;
    const { order, payOrder } = sandboxModal;
    setProcessing(true);
    try {
      if (isSuccess) {
        await api.post('/payments/verify', {
          orderId: order._id,
          razorpayOrderId: payOrder.razorpayOrderId,
          simulateSandboxSuccess: true,
        });
        toast.success('Razorpay test payment verified & order confirmed!');
      } else {
        await api.post('/payments/failure', {
          orderId: order._id,
          razorpayOrderId: payOrder.razorpayOrderId,
          reason: `Payment declined in Razorpay test sandbox (${sandboxInstrument})`,
        });
        toast.error('Payment failed / cancelled');
      }
      setSandboxModal(null);
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment processing error');
    } finally {
      setProcessing(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error('Your cart is empty');

    setProcessing(true);
    try {
      const { data: orderData } = await api.post('/orders', {
        deliveryAddress: address,
        paymentMethod,
        discountCode,
      });
      const order = orderData.order;
      await fetchCart();

      if (paymentMethod === 'Cash on Delivery') {
        toast.success(`Order ${order.orderNumber} placed!`);
        return navigate('/orders');
      }

      // Create Razorpay order on backend
      const { data: payOrder } = await api.post('/payments/create-order', {
        orderId: order._id,
        method: paymentMethod,
      });

      if (payOrder.mode === 'sandbox_demo') {
        // Open clean in-app Razorpay Test Mode Checkout Modal when API keys aren't set yet
        setSandboxModal({ order, payOrder });
        setProcessing(false);
        return;
      }

      // Official Razorpay Checkout SDK when RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET are configured
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Unable to load Razorpay Checkout SDK');
        return navigate('/orders');
      }

      const rzp = new window.Razorpay({
        key: payOrder.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: payOrder.amount,
        currency: payOrder.currency,
        name: 'AgriTech Marketplace',
        description: `Order ${order.orderNumber}`,
        order_id: payOrder.razorpayOrderId,
        prefill: {
          name: address.fullName,
          email: user?.email,
          contact: address.mobile,
        },
        theme: { color: '#166534' },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Razorpay payment verified & order confirmed!');
            navigate('/orders');
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
            navigate('/orders');
          }
        },
        modal: {
          ondismiss: async () => {
            await api.post('/payments/failure', {
              orderId: order._id,
              razorpayOrderId: payOrder.razorpayOrderId,
              reason: 'Checkout modal closed before completion',
            });
            toast.error('Payment was not completed');
            navigate('/orders');
          },
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order placement failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
        Secure Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="font-bold text-lg text-slate-900">Delivery Address</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              placeholder="Recipient Full Name *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={address.mobile}
              onChange={(e) => setAddress({ ...address, mobile: e.target.value })}
              placeholder="Mobile Number *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={address.addressLine}
              onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
              placeholder="Street / House / Landmark *"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              value={address.village}
              onChange={(e) => setAddress({ ...address, village: e.target.value })}
              placeholder="Village / Area"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={address.district}
              onChange={(e) => setAddress({ ...address, district: e.target.value })}
              placeholder="District *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              placeholder="State *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
              placeholder="PIN Code *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#166534]" /> Razorpay Payment Gateway
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#166534] border border-emerald-200">
                {rzpConfig.configured ? `Razorpay (${rzpConfig.mode})` : 'Razorpay Test Sandbox'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {['Razorpay', 'UPI', 'Card', 'NetBanking', 'Cash on Delivery'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                    paymentMethod === m
                      ? 'bg-[#166534] text-white border-[#166534]'
                      : 'bg-[#F8FAF5] text-slate-700 border-emerald-100'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Card/UPI details are never stored on AgriTech servers. Server-side HMAC signature
              verification protects every transaction.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-100 p-6 h-fit space-y-4">
          <h2 className="font-bold text-lg text-slate-900">Order Summary</h2>
          <div className="space-y-2 text-xs max-h-48 overflow-y-auto">
            {items.map((i) => (
              <div key={i.product?._id} className="flex justify-between">
                <span className="text-slate-700">
                  {i.product?.name} × {i.quantity}
                </span>
                <span className="font-semibold">
                  ₹{(i.product?.deal?.isActive ? i.product.deal.discountedPrice : i.product?.pricePerKg) * i.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Promo Code (Optional)
            </label>
            <input
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              placeholder="Try AGRI5"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {estimatedDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Promo Discount</span>
                <span>-₹{estimatedDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-[#166534] pt-2">
              <span>Payable Total</span>
              <span>₹{finalTotal}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={processing || items.length === 0}
            className="w-full py-3 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm disabled:opacity-50"
          >
            {processing ? 'Processing Order...' : `Confirm & Pay ₹${finalTotal}`}
          </button>
        </div>
      </form>

      {/* Razorpay Test Mode Checkout Modal (when RAZORPAY_KEY_ID is not yet configured) */}
      {sandboxModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-emerald-100">
            <div className="bg-[#166534] text-white p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-200 font-bold">
                  Razorpay Test Sandbox
                </p>
                <h3 className="text-lg font-extrabold">AgriTech Marketplace</h3>
                <p className="text-xs text-emerald-100">Order: {sandboxModal.order.orderNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold">₹{sandboxModal.order.finalAmount}</p>
                <p className="text-[11px] text-emerald-200">INR</p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Test Sandbox Mode active (configure <code>RAZORPAY_KEY_ID</code> &{' '}
                <code>RAZORPAY_KEY_SECRET</code> in <code>server/.env</code> for live/test Razorpay
                Checkout widget).
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Select Test Payment Instrument
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    'UPI (GPay / PhonePe)',
                    'Debit / Credit Card (Visa / RuPay)',
                    'NetBanking (SBI / HDFC / ICICI)',
                  ].map((inst) => (
                    <button
                      key={inst}
                      type="button"
                      onClick={() => setSandboxInstrument(inst)}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition ${
                        sandboxInstrument === inst
                          ? 'border-[#166534] bg-emerald-50 text-[#166534]'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleSandboxComplete(false)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-red-200 text-red-600 font-bold text-xs hover:bg-red-50"
                >
                  <XCircle className="w-4 h-4" /> Simulate Failure
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleSandboxComplete(true)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#166534] text-white font-bold text-xs hover:bg-[#14532d]"
                >
                  <CheckCircle2 className="w-4 h-4" /> Pay & Verify
                </button>
              </div>

              <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" /> Verified via HMAC-SHA256 signature on backend
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
