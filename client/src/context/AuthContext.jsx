import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import api, { SOCKET_URL } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [farmerProfile, setFarmerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/users/notifications');
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // silent
    }
  };

  const loadUser = async () => {
    const token = localStorage.getItem('agritech_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);
        setFarmerProfile(data.farmerProfile || null);
        await fetchNotifications();
      }
    } catch {
      localStorage.removeItem('agritech_token');
      setUser(null);
      setFarmerProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!user?._id) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const s = io(SOCKET_URL, { withCredentials: true });
    s.on('connect', () => {
      s.emit('join_user_room', user._id);
    });
    s.on('notification', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((c) => c + 1);
      toast(notif.title, { icon: '🔔' });
    });
    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user?._id]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('agritech_token', data.token);
    setUser(data.user);
    setFarmerProfile(data.farmerProfile || null);
    await fetchNotifications();
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    localStorage.setItem('agritech_token', data.token);
    setUser(data.user);
    setFarmerProfile(data.farmerProfile || null);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('agritech_token');
    setUser(null);
    setFarmerProfile(null);
    setNotifications([]);
    setUnreadCount(0);
    if (socket) socket.disconnect();
  };

  const markNotificationRead = async (id) => {
    await api.put(`/users/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllNotificationsRead = async () => {
    await api.put('/users/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        farmerProfile,
        setUser,
        setFarmerProfile,
        loading,
        login,
        register,
        logout,
        loadUser,
        notifications,
        unreadCount,
        fetchNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        socket,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
