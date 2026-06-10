import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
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
  Trash2,
  AlertCircle,
  Flame,
  Target,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import ProgressBar from "@/components/ProgressBar";
import Modal from "@/components/Modal";
import { mockInterviewers, mockAchievements } from "@/data/mockData";
import {
  useAchievementStore,
  usePrivacyStore,
  useHistoryStore,
  usePlayerStore,
  useTrainingStore,
} from "@/store";

export default function Achievements() {
  const navigate = useNavigate();
  const { achievements, favorites, exampleFavorites } = useAchievementStore();
  const {
    saveRecordings,
    saveAnswers,
    shareStatistics,
    setSaveRecordings,
    setSaveAnswers,
    setShareStatistics,
  } = usePrivacyStore();
  const { sessions, clearHistory } = useHistoryStore();
  const { player, clearPlayer } = usePlayerStore();
  const { streak, dailyTrainings, resetStreak } = useTrainingStore();

  const [showSettings, setShowSettings] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const totalAnswers = sessions.reduce((sum, s) => sum + s.answers.length, 0);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalProgress = Math.round(
    achievements.reduce((sum, a) => sum + (a.progress / a.target) * 100, 0) / achievements.length
  );
  const totalFavorites = favorites.length + exampleFavorites.length;
  const completedDays = Object.values(dailyTrainings).filter((d) => d.completed).length;

  const hasFollowUpCompleted = sessions.some((s) => (s.followUpAnswers?.length || 0) > 0);
  const unlockedInterviewers = mockInterviewers.map((intv) => {
    let unlocked = intv.unlocked;
    switch (intv.id) {
      case "int-1":
        unlocked = true;
        break;
      case "int-2":
        unlocked = sessions.length >= 3;
        break;
      case "int-3":
        unlocked = sessions.length >= 5;
        break;
      case "int-4":
        unlocked = hasFollowUpCompleted;
        break;
      default:
        break;
    }
    return { ...intv, unlocked };
  });

  const stats = [
    { label: "成就解锁", value: `${unlockedCount}/${achievements.length}`, icon: Trophy, color: "text-neon-amber" },
    { label: "练习场次", value: sessions.length, icon: BarChart3, color: "text-neon-green" },
    { label: "答题总数", value: totalAnswers, icon: FileText, color: "text-neon-cyan" },
    { label: "连续打卡", value: `${streak}天`, icon: Flame, color: "text-neon-pink" },
  ];

  const handleExportAllData = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      player,
      sessions,
      achievements,
      favorites,
      exampleFavorites,
      dailyTrainings,
      privacySettings: {
        saveRecordings,
        saveAnswers,
        shareStatistics,
      },
    };

    const content = JSON.stringify(exportData, null, 2);
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-trainer-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportModal(false);
  };

  const handleGenerateReport = () => {
    const report = `
AI面试闯关训练综合报告
生成时间：${new Date().toLocaleString()}

=== 玩家信息 ===
昵称：${player?.nickname || "未设置"}
目标行业：${player?.targetIndustry || "未设置"}
工作年限：${player?.experienceYears || 0}年
难度偏好：${player?.difficulty || "未设置"}

=== 训练统计 ===
完成场次：${sessions.length}场
累计答题：${totalAnswers}道
连续打卡：${streak}天
收藏内容：${totalFavorites}条
成就解锁：${unlockedCount}/${achievements.length}个

=== 成就进度 ===
${achievements.map((a) => `
  [${a.unlocked ? "✓" : " "}] ${a.name} - ${a.progress}/${a.target} (${Math.round((a.progress / a.target) * 100)}%)
  描述：${a.description}
`).join("")}

=== 最近场次 ===
${sessions.slice(0, 5).map((s, i) => `
  ${i + 1}. ${s.jobTitle} - ${s.totalScore}分
     面试官：${s.interviewerName}
     时间：${new Date(s.startTime).toLocaleString()}
     答题数：${s.answers.length}道
`).join("")}

=== 隐私设置 ===
保存录音：${saveRecordings ? "开启" : "关闭"}
保存文字答案：${saveAnswers ? "开启" : "关闭"}
匿名统计：${shareStatistics ? "开启" : "关闭"}

报告生成完毕，继续加油！
    `.trim();

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `training-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportModal(false);
  };

  const handleClearAllData = () => {
    if (window.confirm("确定要清除所有本地数据吗？此操作不可恢复！")) {
      clearHistory();
      clearPlayer();
      resetStreak();
      localStorage.removeItem("achievement-store");
      localStorage.removeItem("training-store");
      setShowClearConfirm(false);
      navigate("/character");
    }
  };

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
          <div className="flex gap-3">
            <NeonButton variant="cyan" onClick={() => setShowExportModal(true)}>
              <Download className="w-4 h-4" />
              导出数据
            </NeonButton>
            <NeonButton variant="purple" onClick={() => setShowSettings(true)}>
              <Settings className="w-4 h-4" />
              隐私设置
            </NeonButton>
          </div>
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
                  {!achievement.unlocked && (
                    <p className="text-xs text-slate-500 mt-3 flex items-center justify-center gap-1">
                      <Target className="w-3 h-3" />
                      还差 {achievement.target - achievement.progress} 步解锁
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
            {unlockedInterviewers.map((intv, i) => (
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
                    {intv.unlocked && (
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-neon-green rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-white" />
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
                    <p className="text-xs text-slate-500 mt-3 flex items-center justify-center gap-1">
                      <Lock className="w-3 h-3" />
                      {intv.unlockCondition || "继续练习解锁"}
                    </p>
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
                  <span className="text-slate-400">累计练习场次</span>
                  <span className="font-mono text-neon-green font-bold">{sessions.length} 场</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                  <span className="text-slate-400">累计答题数</span>
                  <span className="font-mono text-neon-green font-bold">{totalAnswers} 道</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                  <span className="text-slate-400">收藏内容</span>
                  <span className="font-mono text-neon-green font-bold">{totalFavorites} 条</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-700/50">
                  <span className="text-slate-400">完成训练日</span>
                  <span className="font-mono text-neon-green font-bold">{completedDays} 天</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">当前等级</span>
                  <span className="font-mono text-neon-amber font-bold">Lv.{Math.floor(totalAnswers / 10) + 1}</span>
                </div>
              </div>
            </NeonCard>

            <NeonCard color="cyan">
              <h3 className="font-bold text-white mb-4">导出与备份</h3>
              <p className="text-sm text-slate-400 mb-6">
                所有数据默认存储在本地浏览器中，你可以随时导出或清除数据。
              </p>
              <div className="space-y-3">
                <NeonButton fullWidth variant="cyan" onClick={handleExportAllData}>
                  <Download className="w-4 h-4" />
                  导出全部练习数据 (JSON)
                </NeonButton>
                <NeonButton fullWidth variant="green" onClick={handleGenerateReport}>
                  <FileText className="w-4 h-4" />
                  生成综合练习报告
                </NeonButton>
                <NeonButton
                  fullWidth
                  variant="pink"
                  onClick={() => setShowClearConfirm(true)}
                >
                  <Trash2 className="w-4 h-4" />
                  清除所有本地数据
                </NeonButton>
              </div>

              <div className="mt-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <p className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-neon-green" />
                  当前隐私状态
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">保存录音</span>
                    <span className={saveRecordings ? "text-neon-green" : "text-slate-500"}>
                      {saveRecordings ? "已开启" : "已关闭"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">保存文字答案</span>
                    <span className={saveAnswers ? "text-neon-green" : "text-slate-500"}>
                      {saveAnswers ? "已开启" : "已关闭"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">匿名统计</span>
                    <span className={shareStatistics ? "text-neon-green" : "text-slate-500"}>
                      {shareStatistics ? "已开启" : "已关闭"}
                    </span>
                  </div>
                </div>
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
              desc: "在本地保存你的面试录音，用于回放和复盘。关闭后将不会录制和保存任何音频。",
              value: saveRecordings,
              setter: setSaveRecordings,
            },
            {
              label: "保存文字答案",
              desc: "在本地保存你的文字作答内容和AI点评。关闭后报告中将只保留分数和关键词。",
              value: saveAnswers,
              setter: setSaveAnswers,
            },
            {
              label: "匿名使用统计",
              desc: "允许发送匿名使用数据帮助我们改进产品（不包含个人信息和答题内容）。",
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

      <Modal isOpen={showExportModal} onClose={() => setShowExportModal(false)} title="导出数据">
        <p className="text-slate-400 text-sm mb-6">
          选择导出方式，备份你的训练数据以便迁移或存档。
        </p>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={handleExportAllData}
            className="p-4 rounded-xl border-2 border-slate-700 hover:border-neon-cyan hover:bg-neon-cyan/5 transition-all text-left"
          >
            <p className="font-bold text-white mb-1 flex items-center gap-2">
              <Download className="w-4 h-4 text-neon-cyan" />
              JSON 备份
            </p>
            <p className="text-xs text-slate-400">完整数据备份，可用于恢复</p>
          </button>
          <button
            onClick={handleGenerateReport}
            className="p-4 rounded-xl border-2 border-slate-700 hover:border-neon-green hover:bg-neon-green/5 transition-all text-left"
          >
            <p className="font-bold text-white mb-1 flex items-center gap-2">
              <FileText className="w-4 h-4 text-neon-green" />
              综合报告
            </p>
            <p className="text-xs text-slate-400">可读的训练统计报告</p>
          </button>
        </div>
      </Modal>

      <Modal isOpen={showClearConfirm} onClose={() => setShowClearConfirm(false)} title="确认清除数据">
        <div className="text-center py-4">
          <AlertCircle className="w-16 h-16 text-neon-red mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">确定要清除所有数据吗？</h3>
          <p className="text-slate-400 mb-6">
            此操作将删除所有练习记录、成就进度、收藏内容和个人信息，且不可恢复。
          </p>
          <div className="flex justify-center gap-3">
            <NeonButton variant="purple" onClick={() => setShowClearConfirm(false)}>
              <XCircle className="w-4 h-4" />
              取消
            </NeonButton>
            <NeonButton variant="pink" onClick={handleClearAllData}>
              <Trash2 className="w-4 h-4" />
              确认清除
            </NeonButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
