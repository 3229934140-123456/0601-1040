import { motion } from "framer-motion";
import { clsx } from "clsx";

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: "amber" | "green" | "pink" | "purple" | "cyan";
  label?: string;
  showPercent?: boolean;
  height?: string;
  animated?: boolean;
}

export default function ProgressBar({
  value,
  max = 100,
  color = "amber",
  label,
  showPercent = false,
  height = "h-2",
  animated = true,
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  const colorClass = {
    amber: "from-neon-amber to-neon-pink",
    green: "from-neon-green to-neon-cyan",
    pink: "from-neon-pink to-neon-purple",
    purple: "from-neon-purple to-neon-cyan",
    cyan: "from-neon-cyan to-neon-green",
  }[color];

  const shadowClass = {
    amber: "shadow-neon-amber",
    green: "shadow-neon-green",
    pink: "shadow-neon-pink",
    purple: "shadow-neon-purple",
    cyan: "shadow-neon-cyan",
  }[color];

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-sm text-slate-400">{label}</span>}
          {showPercent && (
            <span className="text-sm font-mono text-neon-amber">{Math.round(percent)}%</span>
          )}
        </div>
      )}
      <div className={clsx("w-full bg-slate-800/50 rounded-full overflow-hidden", height)}>
        <motion.div
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={clsx(
            "h-full rounded-full bg-gradient-to-r",
            colorClass,
            shadowClass
          )}
          style={{
            boxShadow: "0 0 10px currentColor",
          }}
        />
      </div>
    </div>
  );
}
