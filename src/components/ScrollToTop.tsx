import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Different scroll behavior for login page
    if (pathname === '/login') {
      // Scroll to center the "Welcome to Wedding Studio" section
      setTimeout(() => {
        const welcomeSection = document.getElementById('welcome-section');
        if (welcomeSection) {
          welcomeSection.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
        } else {
          // Fallback: scroll to a position that centers the login content
          window.scrollTo({ 
            top: window.innerHeight * 0.2, 
            behavior: 'smooth' 
          });
        }
      }, 100);
    } else {
      // For all other pages, scroll to top
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
};

export default ScrollToTop;
