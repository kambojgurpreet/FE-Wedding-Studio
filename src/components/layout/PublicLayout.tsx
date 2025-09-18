import React from 'react';
import { Outlet } from 'react-router-dom';
import PublicNavbar from './PublicNavbar';
import Footer from './Footer';
import ScrollToTop from '../ScrollToTop';

const PublicLayout: React.FC = () => {
  return (
    <div className="h-screen bg-wedding-ivory overflow-hidden flex flex-col">
      <PublicNavbar />
      <ScrollToTop />
      
      <div className="flex-1 mt-[73px] overflow-y-auto">
        <main>
          <Outlet />
        </main>
        
        {/* Show Footer for public pages */}
        <Footer />
      </div>
    </div>
  );
};

export default PublicLayout;
