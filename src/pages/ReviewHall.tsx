import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Play,
  Pause,
  Volume2,
  Sparkles,
  Download,
  Star,
  TrendingUp,
  Target,
  MessageSquare,
  Brain,
  RefreshCw,
  ChevronRight,
  History,
  Clock,
  User,
  MicOff,
  Lock,
  BookOpen,
  Briefcase,
  Zap,
  FileText,
} from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import StarRating from "@/components/StarRating";
import ProgressBar from "@/components/ProgressBar";
import AudioWaveform from "@/components/AudioWaveform";
import KeywordTags from "@/components/KeywordTags";
import Modal from "@/components/Modal";
import {
  useGameStore,
  useAchievementStore,
  useHistoryStore,
  usePrivacyStore,
  useTrainingStore,
} from "@/store";
import { generateImprovedAnswer, calculateScore, formatDuration } from "@/utils";
import type { Answer, Session } from "@/types";

export default function ReviewHall() {
  const navigate = useNavigate();
  const { currentAnswers, currentSession } = useGameStore();
  const { toggleFavorite, favorites, incrementAchievementProgress } = useAchievementStore();
  const { sessions } = useHistoryStore();
  const { saveRecordings, saveAnswers } = usePrivacyStore();
  const { getTodayTraining, streak } = useTrainingStore();

  const [selectedSession, setSelectedSession] = useState<Session | null>(
    currentSession || (sessions.length > 0 ? sessions[0] : null)
  );
  const [selectedAnswer, setSelectedAnswer] = useState<Answer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const [showImproved, setShowImproved] = useState(false);
  const [improvedAnswer, setImprovedAnswer] = useState("");
  const [showExportModal, setShowExportModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressIntervalRef = useRef<number | null>(null);

  const allSessions = sessions;
  const activeSession = selectedSession;

  useEffect(() => {
    if (currentSession && !selectedSession) {
      setSelectedSession(currentSession);
    }
  }, [currentSession]);

  useEffect(() => {
    if (activeSession && !selectedAnswer) {
      const firstAnswer = (activeSession.answers?.[0]) || (activeSession.followUpAnswers?.[0]) || null;
      if (firstAnswer) {
        setSelectedAnswer(firstAnswer);
      }
    }
  }, [activeSession]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const mainAnswers = activeSession?.answers || [];
  const followUpAnswers = activeSession?.followUpAnswers || [];
  const answers = [...mainAnswers, ...followUpAnswers];
  const currentDisplay = selectedAnswer;
  const hasData = answers.length > 0;

  const avgScore = hasData
    ? answers.reduce((sum, a) => sum + calculateScore(a), 0) / answers.length
    : 0;

  const radarData = hasData
    ? [
        { subject: "逻辑思维", A: Math.round(answers.reduce((s, a) => s + a.logicScore, 0) / answers.length), fullMark: 100 },
        { subject: "语言表达", A: Math.round(answers.reduce((s, a) => s + a.expressionScore, 0) / answers.length), fullMark: 100 },
        { subject: "内容深度", A: Math.round(answers.reduce((s, a) => s + a.contentScore, 0) / answers.length), fullMark: 100 },
        { subject: "关键词命中", A: Math.round(
          answers.reduce(
            (s, a) => s + (a.hitKeywords.length / Math.max(a.hitKeywords.length + 2, 1)) * 100,
            0
          ) / answers.length
        ), fullMark: 100 },
        { subject: "应变能力", A: followUpAnswers.length > 0
          ? Math.round(followUpAnswers.reduce((s, a) => s + calculateScore(a), 0) / followUpAnswers.length)
          : 0, fullMark: 100 },
        { subject: "专业度", A: Math.round(mainAnswers.reduce((s, a) => s + a.contentScore, 0) / Math.max(mainAnswers.length, 1)), fullMark: 100 },
      ]
    : [];

  const chartData = [
    ...mainAnswers.map((a, i) => ({
      round: `M${i + 1}`,
      score: calculateScore(a),
      type: "主面试",
    })),
    ...followUpAnswers.map((a, i) => ({
      round: `F${i + 1}`,
      score: calculateScore(a),
      type: "追问",
    })),
  ];

  const isFavorited = currentDisplay ? favorites.some((f) => f.id === currentDisplay.id) : false;

  const handleToggleFavorite = () => {
    if (currentDisplay) {
      toggleFavorite(currentDisplay);
      if (!isFavorited) {
        incrementAchievementProgress("ach-6");
      }
    }
  };

  const handlePlayAudio = () => {
    if (!currentDisplay?.audioBlob) return;

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      } else {
        audioRef.current.play();
        setIsPlaying(true);
        const duration = currentDisplay.duration;
        let elapsed = (playProgress / 100) * duration;
        progressIntervalRef.current = window.setInterval(() => {
          elapsed += 0.1;
          const newProgress = Math.min((elapsed / duration) * 100, 100);
          setPlayProgress(newProgress);
          if (newProgress >= 100) {
            setIsPlaying(false);
            if (progressIntervalRef.current) {
              clearInterval(progressIntervalRef.current);
            }
          }
        }, 100);
      }
    }
  };

  const handleSelectAnswer = (answer: Answer) => {
    setSelectedAnswer(answer);
    setShowImproved(false);
    setIsPlaying(false);
    setPlayProgress(0);
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
  };

  const handleGenerateImproved = () => {
    if (currentDisplay && saveAnswers) {
      setImprovedAnswer(generateImprovedAnswer(currentDisplay.questionContent, currentDisplay.content));
      setShowImproved(true);
      incrementAchievementProgress("ach-7");
    }
  };

  const handleExport = () => {
    setShowExportModal(true);
  };

  const downloadReport = (format: "json" | "txt") => {
    const todayTraining = getTodayTraining();
    const exportAnswers = saveAnswers ? answers : mainAnswers;

    const baseReport = {
      generatedAt: new Date().toISOString(),
      session: activeSession
        ? {
            jobTitle: activeSession.jobTitle,
            interviewerName: activeSession.interviewerName,
            startTime: activeSession.startTime,
            endTime: activeSession.endTime,
            source: activeSession.source,
          }
        : null,
      summary: {
        totalQuestions: exportAnswers.length,
        followUpQuestions: saveAnswers ? followUpAnswers.length : 0,
        averageScore: Math.round(avgScore),
        streakDays: streak,
        todayProgress: todayTraining?.questionsCount || 0,
        todayTarget: todayTraining?.targetCount || 3,
      },
      answers: exportAnswers.map((a) => ({
        question: a.questionContent,
        scores: {
          logic: a.logicScore,
          expression: a.expressionScore,
          content: a.contentScore,
          overall: calculateScore(a),
        },
        keywords: a.hitKeywords,
        ...(saveAnswers && {
          feedback: a.aiFeedback,
          answer: a.content,
          improvedAnswer: a.improvedAnswer,
        }),
        ...(saveRecordings && a.audioBlob && {
          hasRecording: true,
          recordingDuration: a.duration,
        }),
      })),
    };

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === "json") {
      content = JSON.stringify(baseReport, null, 2);
      filename = `interview-report-${Date.now()}.json`;
      mimeType = "application/json";
    } else {
      content = `
面试练习报告
生成时间：${new Date().toLocaleString()}
${activeSession ? `\n岗位：${activeSession.jobTitle}\n面试官：${activeSession.interviewerName}\n来源：${activeSession.source === "warehouse-practice" ? "题库练习" : "岗位闯关"}\n` : ""}
=== 总体评估 ===
总答题数：${exportAnswers.length}
${saveAnswers ? `追问题数：${followUpAnswers.length}\n` : ""}
平均得分：${Math.round(avgScore)}分
连续打卡：${streak}天
今日进度：${todayTraining?.questionsCount || 0}/${todayTraining?.targetCount || 3}题

${exportAnswers
  .map(
    (a, i) => `
--- 第 ${i + 1} 题 ---
问题：${a.questionContent}

得分：逻辑 ${a.logicScore} | 表达 ${a.expressionScore} | 内容 ${a.contentScore} | 综合 ${calculateScore(a)}

命中关键词：${a.hitKeywords.join("、")}

${saveAnswers ? `AI点评：${a.aiFeedback}\n` : ""}
${saveAnswers ? `你的回答：\n${a.content}\n` : "[隐私模式：仅保留题目、分数和关键词摘要]"}

${saveAnswers && a.improvedAnswer ? `AI优化答案：\n${a.improvedAnswer}\n` : ""}

${saveRecordings && a.audioBlob ? `[录音回放可用，时长 ${formatDuration(a.duration)}]\n` : saveRecordings ? "[录音未保存]\n" : ""}
`
  )
  .join("\n")}
      `.trim();
      filename = `interview-report-${Date.now()}.txt`;
      mimeType = "text/plain";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportModal(false);
    incrementAchievementProgress("ach-8");
  };

  if (!hasData) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <h1 className="text-4xl font-bold mb-2">
              <span className="animate-gradient-text">复盘大厅</span>
            </h1>
            <p className="text-slate-400">回顾每一次作答，发现进步空间</p>
          </motion.div>

          {allSessions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <NeonCard color="purple">
                <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                  <History className="w-5 h-5 text-neon-purple" />
                  历史场次 ({allSessions.length})
                </h3>
                <div className="space-y-3">
                  {allSessions.map((session) => {
                    const sMain = session.answers?.length || 0;
                    const sFollow = session.followUpAnswers?.length || 0;
                    return (
                      <motion.button
                        key={session.id}
                        whileHover={{ x: 4 }}
                        onClick={() => setSelectedSession(session)}
                        className="w-full text-left p-4 rounded-xl bg-slate-800/50 border-2 border-transparent hover:border-neon-purple transition-all"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-bold text-white">{session.jobTitle}</p>
                              {session.source === "warehouse-practice" ? (
                                <span className="chip-amber text-xs">题库练习</span>
                              ) : (
                                <span className="chip-green text-xs">岗位闯关</span>
                              )}
                            </div>
                            <p className="text-sm text-slate-400">
                              面试官：{session.interviewerName} · 主{sMain} + 追问{sFollow}道
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-neon-amber">{session.totalScore}分</p>
                            <p className="text-xs text-slate-500">
                              {new Date(session.startTime).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </NeonCard>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <NeonCard color="amber" className="text-center py-16">
              <History className="w-16 h-16 text-neon-amber mx-auto mb-4 opacity-50" />
              <p className="text-xl text-white mb-2">暂无练习记录</p>
              <p className="text-slate-400 mb-6">完成一场面试练习后，这里会显示你的复盘数据</p>
              <NeonButton onClick={() => navigate("/jobs")}>
                <Play className="w-4 h-4" />
                开始练习
              </NeonButton>
            </NeonCard>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">
              <span className="animate-gradient-text">复盘大厅</span>
            </h1>
            <p className="text-slate-400">回顾每一次作答，发现进步空间</p>
            {activeSession && (
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                {activeSession.source === "warehouse-practice" ? (
                  <span className="chip-amber flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    题库练习
                  </span>
                ) : (
                  <span className="chip-green flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    岗位闯关
                  </span>
                )}
                <span className="flex items-center gap-1 text-slate-400">
                  <User className="w-3 h-3" />
                  {activeSession.interviewerAvatar} {activeSession.interviewerName}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Briefcase className="w-3 h-3" />
                  {activeSession.jobTitle}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3 h-3" />
                  {new Date(activeSession.startTime).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <NeonButton variant="purple" onClick={() => setShowHistoryModal(true)}>
              <History className="w-4 h-4" />
              历史场次 ({allSessions.length})
            </NeonButton>
            <NeonButton variant="purple" onClick={() => navigate("/warehouse")}>
              素材仓库 <ChevronRight className="w-4 h-4" />
            </NeonButton>
            <NeonButton variant="green" onClick={handleExport}>
              <Download className="w-4 h-4" />
              导出报告
            </NeonButton>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          {[
            { label: "答题总数", value: answers.length, icon: MessageSquare, color: "text-neon-cyan" },
            { label: "平均得分", value: `${Math.round(avgScore)}分`, icon: Target, color: "text-neon-amber" },
            { label: "最佳表现", value: `${Math.max(...answers.map((a) => calculateScore(a)))}分`, icon: TrendingUp, color: "text-neon-green" },
            { label: "已收藏", value: answers.filter((a) => favorites.some((f) => f.id === a.id)).length, icon: Star, color: "text-neon-pink" },
          ].map((stat, i) => {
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <NeonCard color="purple">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-neon-purple" />
                能力雷达图
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#64748B", fontSize: 10 }} />
                    <Radar
                      name="能力值"
                      dataKey="A"
                      stroke="#8B5CF6"
                      fill="#8B5CF6"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </NeonCard>

            <NeonCard color="green">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-neon-green" />
                分数趋势
              </h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData.length > 0 ? chartData : [{ round: "1", score: Math.round(avgScore) }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="round" tick={{ fill: "#94A3B8", fontSize: 12 }} label={{ value: "轮次", position: "insideBottom", offset: -5, fill: "#64748B" }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0F172A",
                        border: "1px solid #F59E0B",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#F59E0B" }}
                      formatter={(value: number) => [`${value}分`, "得分"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#10B981"
                      strokeWidth={3}
                      dot={{ fill: "#10B981", r: 4 }}
                      activeDot={{ r: 6, fill: "#F59E0B" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </NeonCard>
          </div>

          <div>
            <NeonCard color="amber" className="h-full max-h-[calc(100vh-200px)] overflow-hidden flex flex-col">
              <h3 className="font-bold text-white mb-4 flex-shrink-0 flex items-center gap-2">
                <FileText className="w-5 h-5 text-neon-amber" />
                答题记录
                <span className="text-xs text-slate-400 font-normal ml-auto">
                  主{mainAnswers.length} + 追问{followUpAnswers.length}
                </span>
              </h3>
              <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                {mainAnswers.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 mb-2 flex items-center gap-1 sticky top-0 bg-slate-900/90 backdrop-blur-sm py-1">
                      <Target className="w-3 h-3 text-neon-green" />
                      主面试 ({mainAnswers.length}题)
                    </p>
                    <div className="space-y-2">
                      {mainAnswers.map((answer, i) => (
                        <motion.button
                          key={answer.id}
                          whileHover={{ x: 4 }}
                          onClick={() => handleSelectAnswer(answer)}
                          className={`w-full text-left p-3 rounded-xl transition-all ${
                            selectedAnswer?.id === answer.id
                              ? "bg-neon-amber/10 border-2 border-neon-amber"
                              : "bg-slate-800/50 border-2 border-transparent hover:border-slate-600"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm text-white line-clamp-2 flex-1">
                              <span className="text-neon-green font-mono mr-2 text-xs">M{i + 1}</span>
                              {answer.questionContent}
                            </p>
                            {favorites.some((f) => f.id === answer.id) && (
                              <Star className="w-4 h-4 text-neon-amber flex-shrink-0" fill="#F59E0B" />
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-slate-500">
                              {formatDuration(answer.duration)}
                            </span>
                            <span className="text-xs text-neon-green font-mono">
                              {calculateScore(answer)}分
                            </span>
                            {saveRecordings && answer.audioBlob && (
                              <span className="text-xs text-neon-cyan flex items-center gap-1">
                                <Volume2 className="w-3 h-3" />
                                录音
                              </span>
                            )}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {followUpAnswers.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 mb-2 flex items-center gap-1 sticky top-0 bg-slate-900/90 backdrop-blur-sm py-1">
                      <Zap className="w-3 h-3 text-neon-pink" />
                      追问关卡 ({followUpAnswers.length}题)
                    </p>
                    <div className="space-y-2">
                      {followUpAnswers.map((answer, i) => (
                        <motion.button
                          key={answer.id}
                          whileHover={{ x: 4 }}
                          onClick={() => handleSelectAnswer(answer)}
                          className={`w-full text-left p-3 rounded-xl transition-all ${
                            selectedAnswer?.id === answer.id
                              ? "bg-neon-pink/10 border-2 border-neon-pink"
                              : "bg-slate-800/50 border-2 border-transparent hover:border-slate-600"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm text-white line-clamp-2 flex-1">
                              <span className="text-neon-pink font-mono mr-2 text-xs">F{i + 1}</span>
                              {answer.questionContent}
                            </p>
                            {favorites.some((f) => f.id === answer.id) && (
                              <Star className="w-4 h-4 text-neon-amber flex-shrink-0" fill="#F59E0B" />
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-slate-500">
                              {formatDuration(answer.duration)}
                            </span>
                            <span className="text-xs text-neon-pink font-mono">
                              {calculateScore(answer)}分
                            </span>
                            {saveRecordings && answer.audioBlob && (
                              <span className="text-xs text-neon-cyan flex items-center gap-1">
                                <Volume2 className="w-3 h-3" />
                                录音
                              </span>
                            )}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </NeonCard>
          </div>

          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {currentDisplay ? (
                <motion.div
                  key={currentDisplay.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <NeonCard color="cyan">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <Volume2 className="w-5 h-5 text-neon-cyan" />
                        回放录音
                      </h3>
                      <button
                        onClick={handleToggleFavorite}
                        className={`p-2 rounded-lg transition-all ${
                          isFavorited
                            ? "text-neon-amber bg-neon-amber/10"
                            : "text-slate-400 hover:text-neon-amber hover:bg-neon-amber/10"
                        }`}
                      >
                        <Star className="w-5 h-5" fill={isFavorited ? "#F59E0B" : "none"} />
                      </button>
                    </div>

                    {saveRecordings && currentDisplay.audioBlob ? (
                      <>
                        <audio
                          ref={audioRef}
                          src={currentDisplay.audioBlob}
                          onEnded={() => {
                            setIsPlaying(false);
                            setPlayProgress(100);
                            if (progressIntervalRef.current) {
                              clearInterval(progressIntervalRef.current);
                            }
                          }}
                          onLoadedMetadata={(e) => {
                            if (audioRef.current) {
                              audioRef.current.currentTime = (playProgress / 100) * currentDisplay.duration;
                            }
                          }}
                        />

                        <div className="mb-4 h-16 flex items-center justify-center">
                          <AudioWaveform
                            data={currentDisplay.audioData || []}
                            isPlaying={isPlaying}
                            color="#22D3EE"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={handlePlayAudio}
                              className="w-12 h-12 rounded-full bg-neon-cyan/20 border-2 border-neon-cyan flex items-center justify-center text-neon-cyan hover:shadow-neon-cyan transition-all"
                            >
                              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                            </button>
                            <div>
                              <p className="text-sm text-slate-400 flex items-center gap-1">
                                <Volume2 className="w-3 h-3" />
                                {formatDuration(currentDisplay.duration)}
                              </p>
                              <div className="w-32 h-1 bg-slate-700 rounded-full mt-1 overflow-hidden">
                                <div
                                  className="h-full bg-neon-cyan rounded-full transition-all"
                                  style={{ width: `${playProgress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-neon-cyan">✓ 真实录音</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <MicOff className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                        <p className="text-slate-400 mb-2">
                          {saveRecordings ? "本次回答没有录音数据" : "录音功能已关闭"}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
                          <Lock className="w-3 h-3" />
                          {saveRecordings ? "开始作答时点击录音按钮" : "可在隐私设置中开启"}
                        </p>
                      </div>
                    )}
                  </NeonCard>

                  <NeonCard color="amber">
                    <h3 className="font-bold text-white mb-3">评分详情</h3>
                    <div className="space-y-4">
                      <div>
                        <StarRating score={calculateScore(currentDisplay)} label="综合评分" />
                      </div>
                      <ProgressBar value={currentDisplay.logicScore} label="逻辑思维" color="amber" showPercent />
                      <ProgressBar value={currentDisplay.expressionScore} label="语言表达" color="green" showPercent />
                      <ProgressBar value={currentDisplay.contentScore} label="内容质量" color="pink" showPercent />
                    </div>
                  </NeonCard>

                  <NeonCard color="green">
                    <h3 className="font-bold text-white mb-3">关键词命中</h3>
                    <KeywordTags
                      keywords={["问题分析", "方案设计", "团队协作", "性能优化", "复盘总结", "技术选型"]}
                      hitKeywords={currentDisplay.hitKeywords}
                    />
                  </NeonCard>

                  <NeonCard color="purple">
                    <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-neon-purple" />
                      AI 点评
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {currentDisplay.aiFeedback}
                    </p>
                  </NeonCard>

                  <NeonCard color="pink">
                    <h3 className="font-bold text-white mb-3">我的答案</h3>
                    {saveAnswers ? (
                      <>
                        <p className="text-sm text-slate-300 leading-relaxed mb-4 whitespace-pre-line">
                          {currentDisplay.content || "[未输入文字答案]"}
                        </p>
                        <NeonButton
                          variant="pink"
                          fullWidth
                          onClick={handleGenerateImproved}
                          disabled={showImproved}
                        >
                          <Sparkles className="w-4 h-4" />
                          {showImproved ? "已生成优化答案" : "AI 帮我优化答案"}
                        </NeonButton>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-500 text-sm py-4">
                        <Lock className="w-4 h-4" />
                        <span>文字答案已隐藏，可在隐私设置中开启查看</span>
                      </div>
                    )}
                  </NeonCard>

                  {showImproved && improvedAnswer && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <NeonCard color="green">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-neon-green flex items-center gap-2">
                            <RefreshCw className="w-5 h-5" />
                            AI 优化版
                          </h3>
                          <button
                            onClick={() => setShowImproved(false)}
                            className="text-sm text-slate-400 hover:text-white"
                          >
                            收起
                          </button>
                        </div>
                        <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/50 rounded-lg p-4 max-h-64 overflow-y-auto">
                          {improvedAnswer}
                        </div>
                      </NeonCard>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <NeonCard color="amber" className="text-center py-12">
                    <MessageSquare className="w-12 h-12 text-neon-amber mx-auto mb-3 opacity-50" />
                    <p className="text-slate-400">选择一道题目查看详细复盘</p>
                  </NeonCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <Modal isOpen={showHistoryModal} onClose={() => setShowHistoryModal(false)} title="历史场次">
        {allSessions.length === 0 ? (
          <div className="text-center py-8">
            <History className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-400">暂无历史记录</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
            {allSessions.map((session) => {
              const sMain = session.answers?.length || 0;
              const sFollow = session.followUpAnswers?.length || 0;
              const firstAnswer = (session.answers?.[0]) || (session.followUpAnswers?.[0]) || null;
              return (
                <motion.button
                  key={session.id}
                  whileHover={{ x: 4 }}
                  onClick={() => {
                    setSelectedSession(session);
                    setSelectedAnswer(firstAnswer);
                    setShowHistoryModal(false);
                    setShowImproved(false);
                    setIsPlaying(false);
                    setPlayProgress(0);
                  }}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    selectedSession?.id === session.id
                      ? "bg-neon-purple/10 border-2 border-neon-purple"
                      : "bg-slate-800/50 border-2 border-transparent hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="text-2xl flex-shrink-0">{session.interviewerAvatar}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="font-bold text-white truncate">{session.jobTitle}</p>
                          {session.source === "warehouse-practice" ? (
                            <span className="chip-amber text-xs flex-shrink-0">题库练习</span>
                          ) : (
                            <span className="chip-green text-xs flex-shrink-0">岗位闯关</span>
                          )}
                        </div>
                        <p className="text-sm text-slate-400 truncate">
                          {session.interviewerName} · 主{sMain} + 追问{sFollow}道
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(session.startTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-2xl font-bold text-neon-amber">{session.totalScore}分</p>
                      {selectedSession?.id === session.id && (
                        <p className="text-xs text-neon-purple">当前查看</p>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </Modal>

      <Modal isOpen={showExportModal} onClose={() => setShowExportModal(false)} title="导出练习报告">
        <p className="text-slate-400 mb-4">选择导出格式，报告将包含你本次练习的所有答题数据和AI点评。</p>
        <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <p className="text-sm text-slate-400 mb-2">当前隐私设置：</p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className={`px-2 py-1 rounded ${saveRecordings ? "bg-neon-green/20 text-neon-green" : "bg-slate-700 text-slate-400"}`}>
              录音: {saveRecordings ? "保存" : "不保存"}
            </span>
            <span className={`px-2 py-1 rounded ${saveAnswers ? "bg-neon-green/20 text-neon-green" : "bg-slate-700 text-slate-400"}`}>
              文字答案: {saveAnswers ? "保存" : "不保存"}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => downloadReport("json")}
            className="p-4 rounded-xl border-2 border-slate-700 hover:border-neon-amber hover:bg-neon-amber/5 transition-all text-left"
          >
            <p className="font-bold text-white mb-1">JSON 格式</p>
            <p className="text-xs text-slate-400">结构化数据，适合程序处理</p>
          </button>
          <button
            onClick={() => downloadReport("txt")}
            className="p-4 rounded-xl border-2 border-slate-700 hover:border-neon-green hover:bg-neon-green/5 transition-all text-left"
          >
            <p className="font-bold text-white mb-1">TXT 格式</p>
            <p className="text-xs text-slate-400">纯文本格式，方便阅读打印</p>
          </button>
        </div>
      </Modal>
    </div>
  );
}
