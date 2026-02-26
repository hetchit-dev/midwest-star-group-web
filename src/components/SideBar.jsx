import React from 'react';
import { colors } from '../constants/colors';
import { Calendar, LayoutDashboard, Truck } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router';

const SideBar = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/schedule', label: 'Schedule', icon: Calendar },
  ];

  return (
    <div
      className="flex min-h-screen w-full overflow-hidden"
      style={{ backgroundColor: colors.primaryBackground }}
    >
      {/* Sidebar */}
      <aside
        className="flex flex-col w-16 md:w-64 transition-all duration-300 flex-shrink-0"
        style={{ backgroundColor: colors.primary }}
      >
        {/* Logo */}
        <div
          className="p-3 md:p-6 flex items-center justify-center md:justify-start gap-3"
          style={{ borderBottom: `1px solid ${colors.secondary}` }}
        >
          <div
            className="p-2 rounded-lg flex-shrink-0"
            style={{ backgroundColor: colors.secondary }}
          >
            <Truck className="w-6 h-6" style={{ color: colors.white }} />
          </div>
          <div className="hidden md:block overflow-hidden">
            <h1
              className="text-md font-semibold whitespace-nowrap"
              style={{ color: colors.white }}
            >
              Midwest Star Group
            </h1>
            <p className="text-xs" style={{ color: colors.lightPrimary }}>
              Admin
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 md:p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    title={item.label}
                    className="flex items-center justify-center md:justify-start gap-3 px-2 md:px-4 py-3 rounded-lg transition-colors"
                    style={{
                      backgroundColor: isActive
                        ? colors.secondary
                        : 'transparent',
                      color: isActive ? colors.white : colors.lightPrimary,
                    }}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="hidden md:block font-medium">
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div
          className="p-2 md:p-4"
          style={{ borderTop: `1px solid ${colors.secondary}` }}
        >
          <div
            className="flex items-center justify-center md:block px-2 md:px-4 py-3 rounded-lg"
            style={{ backgroundColor: colors.secondary }}
          >
            {/* Avatar shown on both sizes */}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 md:hidden"
              style={{ backgroundColor: colors.primary }}
            >
              <span
                className="text-xs font-bold"
                style={{ color: colors.white }}
              >
                A
              </span>
            </div>
            {/* Full info shown on desktop */}
            <div className="hidden md:block">
              <p
                className="text-sm font-medium"
                style={{ color: colors.white }}
              >
                Admin User
              </p>
              <p className="text-xs" style={{ color: colors.lightPrimary }}>
                admin@midwest-star-group.com
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default SideBar;
