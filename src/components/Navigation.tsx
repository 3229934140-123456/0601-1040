import { NavLink, useLocation } from "react-router-dom";
import { User, Briefcase, MessageSquare, Zap, BarChart3, Library, Trophy } from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";

const navItems = [
  { to: "/character", label: "角色", icon: User, color: "neon-amber" },
  { to: "/jobs", label: "岗位", icon: Briefcase, color: "neon-green" },
  { to: "/interview/demo", label: "面试", icon: MessageSquare, color: "neon-cyan" },
  { to: "/followup", label: "追问", icon: Zap, color: "neon-pink" },
  { to: "/review", label: "复盘", icon: BarChart3, color: "neon-purple" },
  { to: "/warehouse", label: "素材", icon: Library, color: "neon-amber" },
  { to: "/achievements", label: "成就", icon: Trophy, color: "neon-green" },
];

export default function Navigation() {
  const location = useLocation();

  const isHome = location.pathname === "/";
  if (isHome) return null;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-neon-amber/20"
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-amber to-neon-purple flex items-center justify-center text-xl shadow-neon-amber">
              🎯
            </div>
            <span className="text-xl font-bold animate-gradient-text hidden sm:block">
              面试闯关
            </span>
          </div>

          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.to) || 
                (item.to === "/interview/demo" && location.pathname.startsWith("/interview"));
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={clsx(
                    "relative px-3 py-2 rounded-lg transition-all duration-300 flex items-center gap-2",
                    isActive
                      ? `text-${item.color} bg-${item.color}/10`
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium hidden md:inline">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className={`absolute bottom-0 left-2 right-2 h-0.5 bg-${item.color} rounded-full`}
                      style={{ boxShadow: `0 0 10px var(--tw-color-${item.color})` }}
                    />
                  )}
                </NavLink>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center text-sm font-bold shadow-neon-purple">
              P
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
