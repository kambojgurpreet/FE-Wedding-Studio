import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Phone, MapPin, Instagram, Twitter, Youtube, Facebook, Mail } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-wedding border-t border-gray-100">
      <div className="container-wedding section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-peach rounded-full flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-display font-semibold text-gray-900">
                Wedding Studio
              </span>
            </Link>
            <p className="text-gray-600 mb-6 max-w-md">
              Transform your love story into cinematic magic with AI-powered wedding video generation. 
              Create stunning, personalized wedding videos that capture your unique moments.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://instagram.com/weddingstudio.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
              >
                <Instagram className="w-5 h-5 text-pink-500" />
              </a>
              <a
                href="https://facebook.com/weddingstudio.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
              >
                <Facebook className="w-5 h-5 text-pink-500" />
              </a>
              <a
                href="https://twitter.com/weddingstudio_ai"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
              >
                <Twitter className="w-5 h-5 text-pink-500" />
              </a>
              <a
                href="https://youtube.com/@weddingstudio"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
              >
                <Youtube className="w-5 h-5 text-pink-500" />
              </a>
            </div>
          </div>

          {/* Contact & Links Combined */}
          <div className="lg:col-span-2">
            <h3 className="font-display font-semibold text-gray-900 mb-4">
              Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <ul className="space-y-2">
                <li>
                  <a
                    href="#top"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                    onClick={(e) => {
                      e.preventDefault();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                    onClick={(e) => {
                      e.preventDefault();
                      const element = document.querySelector('#features');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                    onClick={(e) => {
                      e.preventDefault();
                      const element = document.querySelector('#how-it-works');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    How It Works
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                    onClick={(e) => {
                      e.preventDefault();
                      const element = document.querySelector('#pricing');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    Pricing
                  </a>
                </li>
              </ul>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#ai-process"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                    onClick={(e) => {
                      e.preventDefault();
                      const element = document.querySelector('#ai-process');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    AI Technology
                  </a>
                </li>
                <li>
                  <a
                    href="#testimonials"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                    onClick={(e) => {
                      e.preventDefault();
                      const element = document.querySelector('#testimonials');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    Success Stories
                  </a>
                </li>
                <li>
                  <Link
                    to="/login"
                    className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                  >
                    Get Started
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contact Info - Compact */}
          <div>
            <h3 className="font-display font-semibold text-gray-900 mb-4">
              Contact Us
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-primary-500 flex-shrink-0" />
                <a
                  href="mailto:hello@weddingstudio.ai"
                  className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                >
                  hello@weddingstudio.ai
                </a>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-primary-500 flex-shrink-0" />
                <a
                  href="tel:+918800123456"
                  className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
                >
                  +91 88001 23456
                </a>
              </div>
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-600">
                  Mumbai, Maharashtra<br />India 400001
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-200 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-600 text-sm">
              © {currentYear} Wedding Studio. All rights reserved. Made with ❤️ for couples worldwide.
            </div>
            <div className="flex space-x-6 text-sm">
              <Link
                to="/privacy"
                className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
              >
                Terms of Service
              </Link>
              <Link
                to="/support"
                className="text-gray-600 hover:text-primary-500 transition-colors duration-300"
              >
                Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
