import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  Truck,
  LayoutDashboard,
  Calendar,
  Clock,
  Menu,
  X,
  FolderKanban,
  User,
  LogOut,
  ClipboardList,
  GraduationCap,
  Tags,
  Users,
  Download,
  Share,
  Wallet,
  ListTodo,
} from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAuth, signOut } from "firebase/auth";
import { clearUser } from "../store/authSlice";
import NotificationBell from "./NotificationBell";
import { useAddToHomeScreen } from "../context/AddToHomeScreenContext";
import { app } from "../../firebase-config";

const SideBar = () => {
  const auth = getAuth(app);
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { canInstall, isIosDevice, isStandalone, isMobile, promptInstall } =
    useAddToHomeScreen();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Define navigation based on user role
  const adminNavItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/employees", label: "Employees", icon: Users },
    { path: "/categories", label: "Categories", icon: FolderKanban },
    { path: "/schedule", label: "Schedule", icon: Calendar },
    { path: "/scheduler", label: "Scheduler", icon: Clock },
    { path: "/logs", label: "Logs", icon: ClipboardList },
    { path: "/trainings", label: "Trainings", icon: GraduationCap },
    { path: "/shift-labels", label: "Shift Labels", icon: Tags },
    { path: "/tasks", label: "Tasks", icon: ListTodo },
  ];

  const employeeNavItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/logs", label: "Logs", icon: ClipboardList },
    { path: "/wallet", label: "Wallet", icon: Wallet },
    { path: "/schedule", label: "Schedule", icon: Calendar },
    { path: "/trainings", label: "Trainings", icon: GraduationCap },
  ];

  const navItems = user?.role === "user" ? employeeNavItems : adminNavItems;

  const handleLogout = async () => {
    await signOut(auth);
    dispatch(clearUser());
    navigate("/login");
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* 1. MOBILE HEADER (Fixed at top) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-[var(--color-primary-700)] border-b border-[var(--color-primary-500)] shadow-md">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary-500">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-white truncate">
            Midwest Star Group
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {user?.role !== "user" && (
            <div className="bg-white/10 rounded-lg">
              <NotificationBell mobile />
            </div>
          )}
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
      </div>

      {/* 2. OVERLAY */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 lg:hidden ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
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
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="flex p-6 items-center gap-3 border-b border-[var(--color-primary-500)]">
          <div className="p-2 rounded-lg bg-[var(--color-primary-500)]">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-white">
            Midwest Star Group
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
                        ? "bg-[var(--color-primary-500)] text-white"
                        : "text-[var(--color-primary-300)] hover:bg-[var(--color-primary-600)] hover:text-white"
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
        {/* Footer */}
        <div className="p-4 border-t border-primary-500">
          <Link
            to="/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-3 rounded-lg mb-2 transition-colors hover:opacity-80 bg-primary-500"
          >
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-white" />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate text-white">
                  {user?.firstName} {user?.lastName}
                </p>

                <p className="text-xs truncate text-primary-100">
                  {user?.email}
                </p>
              </div>
            </div>
          </Link>

          {!isStandalone && isMobile && (canInstall || isIosDevice) && (
            <button
              onClick={() => {
                if (canInstall) {
                  promptInstall();
                } else if (isIosDevice) {
                  setShowIOSGuide((v) => !v);
                }
              }}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-lg mb-2 text-[var(--color-primary-300)] hover:bg-[var(--color-primary-600)] hover:text-white transition-colors"
            >
              {isIosDevice ? (
                <Share className="w-4 h-4" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span className="text-xs font-medium">Install App</span>
            </button>
          )}

          {showIOSGuide && isIosDevice && (
            <div className="mb-2 p-3 rounded-lg bg-[var(--color-primary-600)] text-xs text-[var(--color-primary-100)] space-y-1">
              <p>
                1. Tap the <strong className="text-white">Share</strong> button
                in Safari
              </p>
              <p>
                2. Tap{" "}
                <strong className="text-white">Add to Home Screen</strong>
              </p>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-danger text-white transition-colors hover:opacity-80"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">Logout</span>
          </button>

          <div className="flex justify-center gap-2 mt-3 text-[10px] text-[var(--color-primary-300)]">
            <Link
              to="/privacy-policy"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-white hover:underline"
            >
              Privacy Policy
            </Link>
            <span>·</span>
            <Link
              to="/terms-of-service"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-white hover:underline"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </aside>

      {/* 4. MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 h-full bg-background">
        {/* Desktop top bar */}
        <div className="hidden lg:flex items-center justify-end px-8 py-3 border-b border-border bg-background shrink-0">
          {user?.role !== "user" && <NotificationBell />}
        </div>

        <div className="flex-1 overflow-x-hidden overflow-y-auto">
          <div className="p-4 md:p-8 pt-20 lg:pt-6 w-full max-w-screen-2xl mx-auto flex flex-col items-center lg:items-stretch">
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
