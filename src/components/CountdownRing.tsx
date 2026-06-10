import { motion } from "framer-motion";
import { formatDuration } from "@/utils";

interface CountdownRingProps {
  timeRemaining: number;
  totalTime: number;
  isUrgent?: boolean;
  size?: number;
  strokeWidth?: number;
}

export default function CountdownRing({
  timeRemaining,
  totalTime,
  isUrgent = false,
  size = 160,
  strokeWidth = 8,
}: CountdownRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, timeRemaining / totalTime));
  const offset = circumference * (1 - progress);

  const getColor = () => {
    if (isUrgent) return "#EF4444";
    if (progress > 0.5) return "#10B981";
    if (progress > 0.25) return "#F59E0B";
    return "#EC4899";
  };

  const color = getColor();

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className={isUrgent ? "animate-flicker" : ""}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(245, 158, 11, 0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.3, ease: "linear" }}
          style={{
            transform: "rotate(-90deg)",
            transformOrigin: "center",
            filter: `drop-shadow(0 0 10px ${color})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`text-4xl font-mono font-bold ${
            isUrgent ? "text-neon-red animate-pulse" : "text-white"
          }`}
          style={{ textShadow: `0 0 20px ${color}` }}
        >
          {formatDuration(timeRemaining)}
        </span>
        <span className="text-xs text-slate-400 mt-1">剩余时间</span>
      </div>
    </div>
  );
}
