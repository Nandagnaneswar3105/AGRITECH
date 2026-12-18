import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) {
      setCart({ items: [] });
      return;
    }
    try {
      setCartLoading(true);
      const { data } = await api.get('/cart');
      if (data.success) setCart(data.cart);
    } catch {
      // ignore
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user?._id]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      toast.error('Please login to add products to your cart');
      return false;
    }
    try {
      const { data } = await api.post('/cart/add', { productId, quantity });
      if (data.success) {
        setCart(data.cart);
        toast.success('Added to cart');
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
    return false;
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      if (data.success) setCart(data.cart);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update quantity');
    }
  };

  const removeItem = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      if (data.success) {
        setCart(data.cart);
        toast.success('Item removed');
      }
    } catch {
      toast.error('Could not remove item');
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setCart({ items: [] });
    } catch {
      // ignore
    }
  };

  const itemCount = (cart?.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0);

  const subtotal = (cart?.items || []).reduce((sum, i) => {
    const p = i.product;
    if (!p) return sum;
    const isDeal =
      p.deal?.isActive && p.deal?.expiryDate && new Date(p.deal.expiryDate) > new Date();
    const unitPrice = isDeal ? p.deal.discountedPrice : p.pricePerKg;
    return sum + unitPrice * i.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
