import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { User, Briefcase, Target, ChevronRight, Sparkles } from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import { usePlayerStore } from "@/store";
import { avatars, industries } from "@/data/mockData";
import { generateId } from "@/utils";

export default function CharacterCreate() {
  const navigate = useNavigate();
  const { setPlayer } = usePlayerStore();

  const [step, setStep] = useState(1);
  const [nickname, setNickname] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);
  const [targetIndustry, setTargetIndustry] = useState(industries[0]);
  const [experienceYears, setExperienceYears] = useState(1);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  const handleComplete = () => {
    setPlayer({
      id: generateId("player"),
      nickname,
      avatar: selectedAvatar,
      targetIndustry,
      experienceYears,
      difficulty,
      totalScore: 0,
      completedRounds: 0,
      createdAt: new Date().toISOString(),
    });
    navigate("/jobs");
  };

  const steps = [
    { num: 1, title: "基本信息", icon: User },
    { num: 2, title: "职业背景", icon: Briefcase },
    { num: 3, title: "难度偏好", icon: Target },
  ];

  const difficultyOptions = [
    { value: "easy", label: "初级", desc: "适合应届生或首次面试", color: "green" as const },
    { value: "medium", label: "中级", desc: "适合1-3年工作经验", color: "amber" as const },
    { value: "hard", label: "高级", desc: "适合3年以上或大厂面试", color: "pink" as const },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold mb-3">
            <span className="animate-gradient-text">创建你的角色</span>
          </h1>
          <p className="text-slate-400">打造专属面试战士，开启闯关之旅</p>
        </motion.div>

        <div className="flex justify-center gap-4 mb-12">
          {steps.map((s) => {
            const Icon = s.icon;
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <motion.div
                key={s.num}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: s.num * 0.1 }}
              >
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                    ${isActive
                      ? "bg-neon-amber/20 border-2 border-neon-amber text-neon-amber shadow-neon-amber"
                      : isDone
                      ? "bg-neon-green/20 border-2 border-neon-green text-neon-green"
                      : "bg-slate-800 border-2 border-slate-700 text-slate-500"
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="hidden sm:block">
                  <p className={`text-sm font-medium ${isActive ? "text-neon-amber" : isDone ? "text-neon-green" : "text-slate-500"}`}>
                    {s.title}
                  </p>
                  <p className="text-xs text-slate-600">Step {s.num}</p>
                </div>
                {s.num < steps.length && (
                  <div className={`w-8 h-0.5 ${step > s.num ? "bg-neon-green" : "bg-slate-700"}`} />
                )}
              </motion.div>
            );
          })}
        </div>

        <NeonCard color="amber" className="max-w-2xl mx-auto">
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div>
                <label className="text-sm text-slate-400 mb-3 block">选择你的头像</label>
                <div className="grid grid-cols-5 gap-3">
                  {avatars.map((avatar) => (
                    <motion.button
                      key={avatar}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`
                        aspect-square text-4xl rounded-xl transition-all duration-300 flex items-center justify-center
                        ${selectedAvatar === avatar
                          ? "bg-neon-amber/20 border-2 border-neon-amber shadow-neon-amber"
                          : "bg-slate-800/50 border-2 border-slate-700 hover:border-slate-500"
                        }
                      `}
                    >
                      {avatar}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-2 block">玩家昵称</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="输入你的昵称..."
                  className="input-neon"
                  maxLength={20}
                />
                <p className="text-xs text-slate-500 mt-1">{nickname.length}/20</p>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div>
                <label className="text-sm text-slate-400 mb-3 block">目标行业</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {industries.map((ind) => (
                    <motion.button
                      key={ind}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setTargetIndustry(ind)}
                      className={`
                        px-4 py-3 rounded-xl font-medium transition-all duration-300
                        ${targetIndustry === ind
                          ? "bg-neon-green/20 border-2 border-neon-green text-neon-green shadow-neon-green"
                          : "bg-slate-800/50 border-2 border-slate-700 text-slate-300 hover:border-slate-500"
                        }
                      `}
                    >
                      {ind}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-3 block">
                  工作年限：<span className="text-neon-amber font-bold">{experienceYears} 年</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-neon-amber"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>应届生</span>
                  <span>5年</span>
                  <span>10年+</span>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-2 text-neon-amber mb-4">
                <Sparkles className="w-5 h-5" />
                <span className="font-medium">选择适合你的挑战难度</span>
              </div>

              <div className="grid gap-4">
                {difficultyOptions.map((opt) => (
                  <motion.button
                    key={opt.value}
                    whileHover={{ x: 8 }}
                    onClick={() => setDifficulty(opt.value as typeof difficulty)}
                    className={`
                      p-5 rounded-xl text-left transition-all duration-300
                      ${difficulty === opt.value
                        ? opt.color === "green"
                          ? "bg-neon-green/10 border-2 border-neon-green shadow-neon-green"
                          : opt.color === "pink"
                          ? "bg-neon-pink/10 border-2 border-neon-pink shadow-neon-pink"
                          : "bg-neon-amber/10 border-2 border-neon-amber shadow-neon-amber"
                        : "bg-slate-800/50 border-2 border-slate-700 hover:border-slate-500"
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`font-bold text-lg ${
                          difficulty === opt.value
                            ? opt.color === "green" ? "text-neon-green" : opt.color === "pink" ? "text-neon-pink" : "text-neon-amber"
                            : "text-white"
                        }`}>
                          {opt.label}
                        </p>
                        <p className="text-sm text-slate-400 mt-1">{opt.desc}</p>
                      </div>
                      {difficulty === opt.value && (
                        <ChevronRight className={`w-6 h-6 ${
                          opt.color === "green" ? "text-neon-green" : opt.color === "pink" ? "text-neon-pink" : "text-neon-amber"
                        }`} />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>

              <div className="glass-card neon-border-purple rounded-xl p-4 mt-6">
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{selectedAvatar}</div>
                  <div className="flex-1">
                    <p className="font-bold text-white">{nickname || "未命名玩家"}</p>
                    <p className="text-sm text-slate-400">
                      目标：{targetIndustry} · {experienceYears}年经验 · {difficultyOptions.find((d) => d.value === difficulty)?.label}难度
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <div className="flex justify-between mt-10 pt-6 border-t border-slate-700/50">
            <NeonButton
              variant="purple"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
            >
              上一步
            </NeonButton>
            {step < 3 ? (
              <NeonButton onClick={() => setStep(step + 1)} disabled={step === 1 && !nickname}>
                下一步 →
              </NeonButton>
            ) : (
              <NeonButton variant="green" onClick={handleComplete} disabled={!nickname}>
                开始闯关 🚀
              </NeonButton>
            )}
          </div>
        </NeonCard>
      </div>
    </div>
  );
}
