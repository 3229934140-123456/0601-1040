import { Star } from "lucide-react";
import { motion } from "framer-motion";

interface StarRatingProps {
  score: number;
  maxScore?: number;
  maxStars?: number;
  label?: string;
}

export default function StarRating({
  score,
  maxScore = 100,
  maxStars = 5,
  label,
}: StarRatingProps) {
  const stars = (score / maxScore) * maxStars;
  const fullStars = Math.floor(stars);
  const hasHalf = stars - fullStars >= 0.5;

  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-xs text-slate-400">{label}</span>}
      <div className="flex items-center gap-1">
        {Array.from({ length: maxStars }).map((_, i) => {
          const isFull = i < fullStars;
          const isHalf = i === fullStars && hasHalf;
          return (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <Star
                className="w-5 h-5 transition-all"
                fill={isFull || isHalf ? "#F59E0B" : "none"}
                stroke={isFull || isHalf ? "#F59E0B" : "#475569"}
                style={{
                  filter: isFull || isHalf ? "drop-shadow(0 0 4px #F59E0B)" : "none",
                  opacity: isHalf ? 0.6 : 1,
                }}
              />
            </motion.div>
          );
        })}
        <span className="text-sm font-mono text-neon-amber ml-2">{score}分</span>
      </div>
    </div>
  );
}
