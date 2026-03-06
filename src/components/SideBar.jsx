import { Outlet, Link, useLocation } from 'react-router';
import {
  Truck,
  LayoutDashboard,
  Calendar,
  Menu,
  X,
  FolderKanban,
} from 'lucide-react';
import { useState } from 'react';

const SideBar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/schedule', label: 'Schedule', icon: Calendar },
    { path: '/categories', label: 'Categories', icon: FolderKanban },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* 1. MOBILE HEADER (Fixed at top) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-[var(--color-primary-700)] border-b border-[var(--color-primary-500)] shadow-md">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary-500">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-white truncate">
            Midwest Star Admin
          </h1>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-[var(--color-primary-500)] active:scale-95 transition-transform"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <Menu className="w-6 h-6 text-white" />
          )}
        </button>
      </div>

      {/* 2. OVERLAY */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 lg:hidden ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* 3. SIDEBAR 
          Key Fix: Use 'absolute' for Mobile/Tablet so it doesn't push the content. 
          Use 'lg:relative' for Desktop so it DOES push the content.
      */}
      <aside
        className={`
          absolute inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 ease-in-out
          bg-[var(--color-primary-700)]
          lg:relative lg:translate-x-0 
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex p-6 items-center gap-3 border-b border-[var(--color-primary-500)]">
          <div className="p-2 rounded-lg bg-[var(--color-primary-500)]">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-white truncate">
            Midwest Star
          </h1>
        </div>

        <nav className="flex-1 p-4 pt-8 lg:pt-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[var(--color-primary-500)] text-white'
                        : 'text-[var(--color-primary-300)] hover:bg-[var(--color-primary-600)] hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* 4. MAIN CONTENT
          Key Fix: Added 'mx-auto' and 'justify-center' logic
      */}
      <main className="flex-1 flex flex-col min-w-0 h-full bg-background">
        <div className="flex-1 overflow-x-hidden overflow-y-auto">
          {/* 'mx-auto' centers the content. 
            'w-full max-w-screen-2xl' keeps it from getting too wide on monitors 
            but allows it to fill the screen on Tablet/Mobile.
          */}
          <div className="p-4 md:p-8 pt-20 lg:pt-8 w-full max-w-screen-2xl mx-auto flex flex-col items-center lg:items-stretch">
            <div className="w-full">
              <Outlet />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SideBar;
