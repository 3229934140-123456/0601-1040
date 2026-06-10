import { motion } from "framer-motion";
import { ReactNode } from "react";
import { clsx } from "clsx";

interface NeonCardProps {
  children: ReactNode;
  className?: string;
  color?: "amber" | "green" | "pink" | "purple" | "cyan";
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
}

export default function NeonCard({
  children,
  className = "",
  color = "amber",
  hover = true,
  glow = true,
  onClick,
}: NeonCardProps) {
  const borderClass = {
    amber: "neon-border",
    green: "neon-border-green",
    pink: "neon-border-pink",
    purple: "neon-border-purple",
    cyan: "neon-border-cyan",
  }[color];

  const shadowClass = {
    amber: "hover:shadow-neon-amber",
    green: "hover:shadow-neon-green",
    pink: "hover:shadow-neon-pink",
    purple: "hover:shadow-neon-purple",
    cyan: "hover:shadow-neon-cyan",
  }[color];

  const glowShadowClass = {
    amber: "shadow-neon-amber",
    green: "shadow-neon-green",
    pink: "shadow-neon-pink",
    purple: "shadow-neon-purple",
    cyan: "shadow-neon-cyan",
  }[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onClick={onClick}
      className={clsx(
        "glass-card rounded-xl p-6 transition-all duration-300",
        borderClass,
        glow && glowShadowClass,
        hover && `${shadowClass} hover:-translate-y-1 hover:scale-[1.02]`,
        className
      )}
    >
      {children}
    </motion.div>
  );
}
