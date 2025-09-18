import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const PublicNavbar = () => {

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md shadow-soft z-50">
      <div className="container-wedding section-padding py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-display font-semibold text-gray-900 group-hover:text-primary-500 transition-colors duration-300">
              Wedding Studio
            </span>
          </Link>

          {/* Clean navigation - no nav links, just the CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/login" className="btn-primary">
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button - Only for Login */}
          <div className="md:hidden">
            <Link to="/login" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavbar;
