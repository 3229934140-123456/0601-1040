import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, Target, TrendingUp, Zap } from "lucide-react";
import NeonButton from "@/components/NeonButton";
import { usePlayerStore } from "@/store";

export default function Landing() {
  const navigate = useNavigate();
  const { player } = usePlayerStore();

  const handleStart = () => {
    if (player) {
      navigate("/jobs");
    } else {
      navigate("/character");
    }
  };

  const features = [
    { icon: Target, title: "闯关模式", desc: "从易到难，层层递进的面试挑战", color: "text-neon-amber" },
    { icon: Zap, title: "实时反馈", desc: "语速、逻辑、关键词实时检测提示", color: "text-neon-green" },
    { icon: TrendingUp, title: "数据复盘", desc: "分数曲线、能力雷达、成长可视化", color: "text-neon-pink" },
    { icon: Sparkles, title: "AI赋能", desc: "答案改写、STAR引导、智能点评", color: "text-neon-purple" },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid" />

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center z-10 max-w-4xl"
      >
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="text-8xl mb-6 inline-block"
        >
          🎯
        </motion.div>

        <h1 className="text-6xl md:text-7xl font-bold mb-4">
          <span className="animate-gradient-text">面试闯关</span>
        </h1>

        <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          用游戏化方式练习结构化面试，从角色扮演到压力追问，
          <br className="hidden md:block" />
          AI陪你解锁每一关，让offer不再遥远
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
        >
          <NeonButton size="lg" onClick={handleStart}>
            {player ? "继续闯关 →" : "开始冒险 →"}
          </NeonButton>
          <NeonButton size="lg" variant="purple" onClick={() => navigate("/achievements")}>
            查看成就
          </NeonButton>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                className="glass-card neon-border p-6 rounded-xl hover:shadow-neon-amber hover:-translate-y-1 transition-all duration-300"
              >
                <Icon className={`w-10 h-10 mb-3 ${feature.color}`} style={{ filter: "drop-shadow(0 0 10px currentColor)" }} />
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400">{feature.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 text-slate-500 text-sm z-10"
      >
        <p>💡 提示：所有数据本地存储，保护你的隐私安全</p>
      </motion.div>
    </div>
  );
}
