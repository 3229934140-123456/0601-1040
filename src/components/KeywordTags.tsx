import { Check } from "lucide-react";
import { motion } from "framer-motion";

interface KeywordTagsProps {
  keywords: string[];
  hitKeywords: string[];
}

export default function KeywordTags({ keywords, hitKeywords }: KeywordTagsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword, index) => {
        const isHit = hitKeywords.includes(keyword);
        return (
          <motion.span
            key={keyword}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className={`
              inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium
              transition-all duration-300
              ${isHit
                ? "bg-neon-green/20 text-neon-green border border-neon-green/50 shadow-neon-green"
                : "bg-slate-800/50 text-slate-400 border border-slate-700/50"
              }
            `}
          >
            {isHit && <Check className="w-3 h-3" />}
            {keyword}
          </motion.span>
        );
      })}
    </div>
  );
}
