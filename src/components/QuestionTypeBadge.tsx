import { MessageSquare, Zap, Brain, Target } from "lucide-react";
import { QuestionType } from "@/types";

const typeConfig: Record<QuestionType, { label: string; icon: typeof MessageSquare; color: string; bg: string }> = {
  behavioral: {
    label: "行为面试",
    icon: Brain,
    color: "text-neon-amber",
    bg: "bg-neon-amber/10 border-neon-amber/30",
  },
  technical: {
    label: "技术面试",
    icon: Target,
    color: "text-neon-green",
    bg: "bg-neon-green/10 border-neon-green/30",
  },
  situational: {
    label: "情景面试",
    icon: MessageSquare,
    color: "text-neon-cyan",
    bg: "bg-neon-cyan/10 border-neon-cyan/30",
  },
  stress: {
    label: "压力面试",
    icon: Zap,
    color: "text-neon-pink",
    bg: "bg-neon-pink/10 border-neon-pink/30",
  },
};

interface QuestionTypeBadgeProps {
  type: QuestionType;
}

export default function QuestionTypeBadge({ type }: QuestionTypeBadgeProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.color}`}
    >
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
}
