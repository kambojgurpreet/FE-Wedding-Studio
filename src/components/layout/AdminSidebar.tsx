import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Folder, 
  BarChart2, 
  Settings, 
  CreditCard, 
  Bell,
  UserCheck,
  Database,
  Ticket,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

const adminNavLinks = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'User Management', path: '/admin/users', icon: Users },
  { name: 'Request Management', path: '/admin/requests', icon: FileText },
  { name: 'Asset Management', path: '/admin/assets', icon: Folder },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart2 },
  { name: 'Credit Management', path: '/admin/credits', icon: CreditCard },
  { name: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { name: 'Notifications', path: '/admin/notifications', icon: Bell },
  { name: 'User Verification', path: '/admin/verification', icon: UserCheck },
  { name: 'System Settings', path: '/admin/settings', icon: Settings },
  { name: 'Database', path: '/admin/database', icon: Database },
];

const AdminSidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('admin-sidebar-collapsed');
    return saved ? JSON.parse(saved) : false;
  });

  // Save collapse state to localStorage and notify layouts in same tab
  useEffect(() => {
    localStorage.setItem('admin-sidebar-collapsed', JSON.stringify(isCollapsed));
    window.dispatchEvent(new CustomEvent('admin-sidebar-toggle', { detail: isCollapsed }));
  }, [isCollapsed]);

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <aside className={`${
      isCollapsed ? 'w-14' : 'w-64'
    } bg-gradient-to-b from-white via-rose-50/30 to-white shadow-xl border-r border-rose-100 hidden md:flex flex-col fixed left-0 top-[88px] bottom-0 overflow-hidden transition-all duration-300 ease-in-out z-30`}>
      
      {/* Navigation Links */}
      <div className="flex-1 py-2">
        <nav className={`space-y-1 ${isCollapsed ? 'px-1' : 'px-3'}`}>
          {adminNavLinks.map((link) => {
            const Icon = link.icon;
            const isActive = isActivePath(link.path);
            
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`group relative flex items-center rounded-lg transition-all duration-200 ease-in-out ${
                  isCollapsed ? 'px-1 py-2.5 justify-center mx-1' : 'px-3 py-2.5'
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/20'
                    : 'text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50'
                } hover:scale-[1.01]`}
                title={isCollapsed ? link.name : undefined}
              >
                {/* Icon */}
                <Icon className={`flex-shrink-0 transition-all duration-200 ${
                  isCollapsed ? 'w-4 h-4' : 'w-4 h-4'
                } ${
                  isActive ? 'text-white' : 'text-gray-500 group-hover:text-pink-600'
                }`} />
                
                {/* Label */}
                <span className={`font-medium transition-all duration-300 overflow-hidden whitespace-nowrap ${
                  isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100 ml-3'
                }`}>
                  {link.name}
                </span>

                {/* Active Indicator */}
                {isActive && (
                  <div className={`absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-pink-400 to-rose-500 rounded-l-full transition-all duration-300 ${
                    isCollapsed ? 'opacity-0' : 'opacity-100'
                  }`} />
                )}

                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-white text-gray-800 text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 border border-rose-200">
                    {link.name}
                    <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-1.5 h-1.5 bg-white rotate-45 border-l border-b border-rose-200"></div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Section */}
      <div className={`border-t border-rose-100 transition-all duration-300 ${
        isCollapsed ? 'px-1 pb-4' : 'px-3 pb-8'
      }`}>
        {/* Collapse/Expand Button */}
        <div className="py-3">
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

export default AdminSidebar;
