import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ScanSearch,
  History,
  Info,
  Building2,
  PanelLeft,
  CalendarDays,
  ChevronRight,
  X,
} from "lucide-react";
import { health } from "../../services/api";

const links = [
  ["/checker", "Bulk Checker", ScanSearch],
  ["/overview", "Overview", LayoutDashboard],
  ["/history", "Search History", History],
  ["/about", "About", Info],
] as const;

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [open, toggle] = useState(false);
  const [online, setOnline] = useState<boolean>();
  useEffect(() => {
    const ping = () =>
      health()
        .then((r) => setOnline(r.data.status === "ok"))
        .catch(() => setOnline(false));
    ping();
    const timer = setInterval(ping, 30000);
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <div className={open ? "shell toggled" : "shell"}>
      {open && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => toggle(false)}
        />
      )}
      <aside>
        <div className="brand">
          <span>
            <Building2 size={24} />
          </span>
          CIN Checker
          <button
            className="ml-auto md:hidden"
            aria-label="Close navigation"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          <small>Workspace</small>
          {links.map(([path, label, Icon]) => (
            <NavLink key={path} to={path} end onClick={() => toggle(false)}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="system">
          <i className={online ? "up" : online === false ? "down" : ""} />
          {online
            ? "Health check passed"
            : online === false
              ? "Health check failed"
              : "Checking health…"}
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button aria-label="Toggle sidebar" onClick={() => toggle(!open)}>
            <PanelLeft size={19} />
          </button>
          <span className="hidden sm:contents">
            Workspace <ChevronRight size={14} />
          </span>
          <b>{links.find(([path]) => pathname === path)?.[1]}</b>
          <time>
            <CalendarDays size={16} />
            {new Date().toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </time>
        </header>
        <main key={pathname}>{children}</main>
      </div>
    </div>
  );
}
