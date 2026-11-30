import { Link, NavLink, Outlet } from "react-router-dom";
import { UserButton } from "@clerk/clerk-react";
import { FolderKanban, GraduationCap, LayoutDashboard, Plus, User } from "lucide-react";
import NotificationBell from "./NotificationBell.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/projects/create", label: "Create", icon: Plus },
  { to: "/profile", label: "Profile", icon: User },
];

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-slate-100 shadow-2xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00072D] text-amber-400 shadow-xs">
              <GraduationCap size={18} />
            </span>
            <span className="hidden sm:inline">CollabX</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden h-full self-stretch items-center gap-1 md:flex">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/projects" || to === "/dashboard"}
                className={({ isActive }) =>
                  `flex h-full items-center justify-center gap-2 px-4 text-sm font-semibold transition-colors rounded-none ${
                    isActive
                      ? "bg-[#FFD700] text-black shadow-none border-none"
                      : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={16} className={isActive ? "text-black" : "text-slate-500"} />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right side: bell + user */}
          <div className="flex items-center gap-2">
            <NotificationBell />
            <UserButton afterSignOutUrl="/sign-in" />
          </div>
        </div>

        {/* Mobile bottom nav */}
        <nav className="flex h-14 overflow-x-auto border-t border-slate-200 md:hidden bg-slate-100">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/projects" || to === "/dashboard"}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors h-full rounded-none ${
                  isActive
                    ? "bg-[#FFD700] text-black"
                    : "text-slate-500 hover:text-slate-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? "text-black" : ""} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
