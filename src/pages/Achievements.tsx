import { useState } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Lock,
  Shield,
  Download,
  Settings,
  Eye,
  EyeOff,
  FileText,
  BarChart3,
  Users,
  Star,
  Zap,
} from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import ProgressBar from "@/components/ProgressBar";
import Modal from "@/components/Modal";
import { mockInterviewers } from "@/data/mockData";
import { useAchievementStore, usePrivacyStore, useHistoryStore, usePlayerStore } from "@/store";

export default function Achievements() {
  const { achievements } = useAchievementStore();
  const { saveRecordings, saveAnswers, shareStatistics, setSaveRecordings, setSaveAnswers, setShareStatistics } = usePrivacyStore();
  const { sessions } = useHistoryStore();
  const { player } = usePlayerStore();
  const [showSettings, setShowSettings] = useState(false);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalProgress = Math.round(
    achievements.reduce((sum, a) => sum + (a.progress / a.target) * 100, 0) / achievements.length
  );

  const stats = [
    { label: "成就解锁", value: `${unlockedCount}/${achievements.length}`, icon: Trophy, color: "text-neon-amber" },
    { label: "练习场次", value: sessions.length || 5, icon: BarChart3, color: "text-neon-green" },
    { label: "答题总数", value: sessions.length * 5 || 25, icon: FileText, color: "text-neon-cyan" },
    { label: "面试官解锁", value: `${mockInterviewers.filter((i) => i.unlocked).length}/${mockInterviewers.length}`, icon: Users, color: "text-neon-pink" },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <h1 className="text-4xl font-bold mb-3">
              <span className="animate-gradient-text">成就中心</span>
            </h1>
            <p className="text-slate-400">记录每一次成长，解锁专属荣耀</p>
          </div>
          <NeonButton variant="purple" onClick={() => setShowSettings(true)}>
            <Settings className="w-4 h-4" />
            隐私设置
          </NeonButton>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <NeonCard color={i % 2 === 0 ? "amber" : "purple"}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">{stat.label}</p>
                      <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                    </div>
                    <Icon className={`w-10 h-10 ${stat.color} opacity-60`} />
                  </div>
                </NeonCard>
              </motion.div>
            );
          })}
        </div>

        <NeonCard color="amber" className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-neon-amber" />
              总体进度
            </h3>
            <span className="text-2xl font-bold text-neon-amber font-mono">{totalProgress}%</span>
          </div>
          <ProgressBar value={totalProgress} color="amber" height="h-4" />
        </NeonCard>

        <div className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-neon-amber" />
            成就徽章
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {achievements.map((achievement, i) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <NeonCard
                  color={achievement.unlocked ? "amber" : "purple"}
                  className={`text-center relative overflow-hidden ${!achievement.unlocked ? "opacity-70" : ""}`}
                  glow={achievement.unlocked}
                >
                  {achievement.unlocked && (
                    <div className="absolute top-2 right-2">
                      <Star className="w-4 h-4 text-neon-amber" fill="#F59E0B" />
                    </div>
                  )}
                  <motion.div
                    animate={achievement.unlocked ? { rotate: [0, 5, -5, 0] } : {}}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                    className="text-6xl mb-4"
                  >
                    {achievement.unlocked ? achievement.icon : "🔒"}
                  </motion.div>
                  <h3 className={`font-bold mb-1 ${achievement.unlocked ? "text-neon-amber text-glow-amber" : "text-slate-400"}`}>
                    {achievement.name}
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">{achievement.description}</p>
                  <ProgressBar
                    value={achievement.progress}
                    max={achievement.target}
                    color={achievement.unlocked ? "amber" : "purple"}
                    showPercent
                  />
                  {achievement.unlocked && achievement.unlockedAt && (
                    <p className="text-xs text-slate-500 mt-3">
                      解锁于 {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                </NeonCard>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-neon-purple" />
            面试官图鉴
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {mockInterviewers.map((intv, i) => (
              <motion.div
                key={intv.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <NeonCard
                  color={intv.unlocked ? "purple" : "cyan"}
                  className={`text-center ${!intv.unlocked ? "opacity-60" : ""}`}
                >
                  <div className="relative inline-block mb-4">
                    <div className="text-6xl">{intv.avatar}</div>
                    {!intv.unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                        <Lock className="w-8 h-8 text-slate-400" />
                      </div>
                    )}
                  </div>
                  <h3 className={`font-bold text-lg mb-1 ${intv.unlocked ? "text-white" : "text-slate-500"}`}>
                    {intv.name}
                  </h3>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${
                    intv.unlocked
                      ? "bg-neon-purple/20 text-neon-purple border border-neon-purple/30"
                      : "bg-slate-700/50 text-slate-500"
                  }`}>
                    {intv.personality}
                  </span>
                  <p className="text-xs text-slate-400 leading-relaxed">{intv.description}</p>
                  {!intv.unlocked && (
                    <p className="text-xs text-slate-500 mt-3">完成更多关卡解锁</p>
                  )}
                </NeonCard>
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Shield className="w-6 h-6 text-neon-green" />
            数据与隐私
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <NeonCard color="green">
              <h3 className="font-bold text-white mb-4">练习数据统计</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                  <span className="text-slate-400">累计练习次数</span>
                  <span className="font-mono text-neon-green font-bold">{sessions.length || 5} 次</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                  <span className="text-slate-400">累计答题数</span>
                  <span className="font-mono text-neon-green font-bold">{sessions.length * 5 || 25} 道</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                  <span className="text-slate-400">收藏优秀答案</span>
                  <span className="font-mono text-neon-green font-bold">3 道</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">当前等级</span>
                  <span className="font-mono text-neon-amber font-bold">Lv.{player?.completedRounds || 3}</span>
                </div>
              </div>
            </NeonCard>

            <NeonCard color="cyan">
              <h3 className="font-bold text-white mb-4">导出与备份</h3>
              <p className="text-sm text-slate-400 mb-6">
                所有数据默认存储在本地浏览器中，你可以随时导出或清除数据。
              </p>
              <div className="space-y-3">
                <NeonButton fullWidth variant="cyan">
                  <Download className="w-4 h-4" />
                  导出全部练习数据 (JSON)
                </NeonButton>
                <NeonButton fullWidth variant="green">
                  <FileText className="w-4 h-4" />
                  生成综合练习报告
                </NeonButton>
                <NeonButton fullWidth variant="pink">
                  清除所有本地数据
                </NeonButton>
              </div>
            </NeonCard>
          </div>
        </div>
      </div>

      <Modal isOpen={showSettings} onClose={() => setShowSettings(false)} title="隐私设置">
        <p className="text-slate-400 text-sm mb-6">
          我们非常重视你的隐私。所有数据默认仅存储在你的本地设备中，不会上传到任何服务器。
        </p>

        <div className="space-y-5">
          {[
            {
              label: "保存录音数据",
              desc: "在本地保存你的面试录音，用于回放和复盘",
              value: saveRecordings,
              setter: setSaveRecordings,
            },
            {
              label: "保存文字答案",
              desc: "在本地保存你的文字作答内容和AI点评",
              value: saveAnswers,
              setter: setSaveAnswers,
            },
            {
              label: "匿名使用统计",
              desc: "允许发送匿名使用数据帮助我们改进产品（不包含个人信息和答题内容）",
              value: shareStatistics,
              setter: setShareStatistics,
            },
          ].map((item) => (
            <div key={item.label} className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-800/30">
              <div className="flex-1">
                <p className="font-medium text-white flex items-center gap-2">
                  {item.value ? <Eye className="w-4 h-4 text-neon-green" /> : <EyeOff className="w-4 h-4 text-slate-500" />}
                  {item.label}
                </p>
                <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
              </div>
              <button
                onClick={() => item.setter(!item.value)}
                className={`relative w-14 h-8 rounded-full transition-all ${
                  item.value ? "bg-neon-green" : "bg-slate-700"
                }`}
              >
                <motion.div
                  animate={{ x: item.value ? 28 : 4 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-6 h-6 rounded-full bg-white shadow-lg"
                />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <NeonButton variant="green" onClick={() => setShowSettings(false)}>
            保存设置
          </NeonButton>
        </div>
      </Modal>
    </div>
  );
}
