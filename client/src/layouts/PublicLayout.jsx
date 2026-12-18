import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FloatingChatbot from '../components/FloatingChatbot';

const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF5]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingChatbot />
    </div>
  );
};

export default PublicLayout;
