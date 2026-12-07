import { NavLink, useLocation } from "react-router-dom";
import { Home, Inbox, CheckSquare, Calendar, User } from "lucide-react";
import { useInbox } from "../data/studio";

// The five things people reach for on a phone: today, messages, tasks, schedule, themselves.
const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Inbox, label: "Inbox", path: "/inbox" },
  { icon: CheckSquare, label: "Tasks", path: "/tasks" },
  { icon: Calendar, label: "Calendar", path: "/calendar" },
  { icon: User, label: "Profile", path: "/profile" },
];

export default function MobileNav() {
  const location = useLocation();
  const unread = useInbox().filter((i) => !i.read).length;
  const isActive = (path: string) => (path === "/" ? location.pathname === "/" : location.pathname.startsWith(path));

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-warm-gray-200 z-30 flex items-center px-1" aria-label="Primary">
      {navItems.map((item) => {
        const on = isActive(item.path);
        return (
          <NavLink key={item.path} to={item.path} className="flex-1 flex flex-col items-center justify-center gap-1 py-2 relative" aria-label={item.path === "/inbox" && unread ? `Inbox, ${unread} unread` : item.label}>
            <span className="relative">
              <item.icon size={22} strokeWidth={on ? 2 : 1.5} className={on ? "text-[#1A1A1A]" : "text-[#5A5A5A]"} />
              {item.path === "/inbox" && unread > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1A1A] text-white text-[12px] leading-[18px] text-center font-medium">{unread}</span>
              )}
            </span>
            <span className={`text-[12px] ${on ? "text-[#1A1A1A] font-semibold" : "text-[#5A5A5A] font-medium"}`}>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
