import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Film, 
  Folder, 
  Clipboard, 
  BarChart2, 
  Ticket, 
  UploadCloud, 
  Settings,
  DollarSign,
  CreditCard,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

const userNavLinks = [
  { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
  { name: 'Assets', path: '/app/assets', icon: Folder },
  { name: 'AI Videos', path: '/app/videos', icon: Film },
  { name: 'Moodboard', path: '/app/moodboard', icon: Clipboard },
  // { name: 'Analytics', path: '/app/analytics', icon: BarChart2 },
  // { name: 'Credits', path: '/app/credits', icon: CreditCard },
  // { name: 'Payment', path: '/app/payment', icon: DollarSign },
];

const AuthenticatedSidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved ? JSON.parse(saved) : false;
  });

  // Save collapse state to localStorage
  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', JSON.stringify(isCollapsed));
    window.dispatchEvent(new CustomEvent('user-sidebar-toggle', { detail: isCollapsed }));
  }, [isCollapsed]);

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <aside className={`${
      isCollapsed ? 'w-20' : 'w-64'
    } bg-gradient-to-b from-white via-rose-50/30 to-white shadow-xl border-r border-rose-100 hidden md:flex flex-col fixed left-0 top-[88px] bottom-0 overflow-hidden transition-all duration-300 ease-in-out z-30`}>
      
      {/* Navigation Links */}
      <div className="flex-1 py-2">
        <nav className={`space-y-1 px-2 ${isCollapsed ? 'px-1' : 'px-3'}`}>
          {userNavLinks.map((link) => {
            const Icon = link.icon;
            const isActive = isActivePath(link.path);
            
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`group relative flex items-center rounded-xl transition-all duration-300 ease-in-out ${
                  isCollapsed ? 'px-3 py-2 justify-center' : 'px-4 py-3'
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                    : 'text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50'
                } hover:scale-[1.02] hover:shadow-md`}
                title={isCollapsed ? link.name : undefined}
              >
                {/* Icon */}
                <Icon className={`flex-shrink-0 transition-all duration-200 ${
                  isCollapsed ? 'w-5 h-5' : 'w-5 h-5'
                } ${
                  isActive ? 'text-white' : 'text-gray-500 group-hover:text-pink-600'
                }`} />
                
                {/* Label */}
                <span className={`font-medium transition-all duration-300 overflow-hidden ${
                  isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100 ml-4'
                }`}>
                  {link.name}
                </span>

                {/* Active Indicator */}
                {isActive && (
                  <div className={`absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-pink-400 to-rose-500 rounded-l-full transition-all duration-300 ${
                    isCollapsed ? 'opacity-0' : 'opacity-100'
                  }`} />
                )}

                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full ml-4 px-3 py-2 bg-white text-gray-800 text-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 border border-rose-200">
                    {link.name}
                    <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-white rotate-45 border-l border-b border-rose-200"></div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Section */}
      <div className={`border-t border-rose-100 transition-all duration-300 pb-4 ${
        isCollapsed ? 'px-3' : 'px-4'
      }`}>
        {/* Collapse/Expand Button */}
        <div className="py-3 border-b border-rose-100">
          <button
            onClick={toggleSidebar}
            className={`w-full flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-600 transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm ${
              isCollapsed ? 'p-2' : 'p-2'
            }`}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span className="ml-2 text-sm font-medium">Collapse</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AuthenticatedSidebar;
