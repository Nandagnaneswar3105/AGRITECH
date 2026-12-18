import { useEffect, useState } from 'react';
import { Package, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.put(`/orders/${orderId}/cancel`, { reason: 'Cancelled by buyer' });
      toast.success('Order cancelled');
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel order');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Orders & Tracking</h1>

      {loading ? (
        <div className="h-48 rounded-2xl bg-emerald-50 animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-100 p-10 text-center">
          <Package className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
          <p className="font-bold text-slate-800">No orders placed yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord._id}
              className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <p className="font-extrabold text-[#166534]">{ord.orderNumber}</p>
                  <p className="text-xs text-slate-500">
                    Placed on {new Date(ord.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full font-bold bg-emerald-50 text-[#166534]">
                    {ord.orderStatus}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full font-bold ${
                      ord.paymentStatus === 'Paid'
                        ? 'bg-green-100 text-green-800'
                        : ord.paymentStatus === 'Failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    Payment: {ord.paymentStatus} ({ord.paymentMethod})
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {ord.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity} {item.unit}
                    </span>
                    <span className="font-semibold">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="font-extrabold text-base text-slate-900">
                  Total Paid/Payable: ₹{ord.finalAmount}
                </span>
                {!['Shipped', 'Delivered', 'Cancelled', 'Refund Initiated'].includes(
                  ord.orderStatus
                ) && (
                  <button
                    type="button"
                    onClick={() => handleCancel(ord._id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
