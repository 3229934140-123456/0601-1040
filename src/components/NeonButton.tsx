import { motion } from "framer-motion";
import { ReactNode, ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";

interface NeonButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag"> {
  children: ReactNode;
  variant?: "amber" | "green" | "pink" | "purple" | "cyan";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export default function NeonButton({
  children,
  variant = "amber",
  size = "md",
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: NeonButtonProps) {
  const variantClass = {
    amber: "btn-neon",
    green: "btn-neon-green",
    pink: "btn-neon-pink",
    purple:
      "relative px-6 py-3 font-medium rounded-lg transition-all duration-300 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 border border-neon-purple/40 text-neon-purple hover:text-white hover:shadow-neon-purple hover:scale-105 active:scale-95",
    cyan:
      "relative px-6 py-3 font-medium rounded-lg transition-all duration-300 bg-gradient-to-r from-neon-cyan/20 to-neon-green/20 border border-neon-cyan/40 text-neon-cyan hover:text-white hover:shadow-neon-cyan hover:scale-105 active:scale-95",
  }[variant];

  const sizeClass = {
    sm: "text-sm px-4 py-2",
    md: "text-base px-6 py-3",
    lg: "text-lg px-8 py-4",
  }[size];

  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      className={clsx(
        variantClass,
        sizeClass,
        fullWidth && "w-full",
        disabled && "opacity-50 cursor-not-allowed hover:scale-100 hover:shadow-none",
        className
      )}
      disabled={disabled}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}
