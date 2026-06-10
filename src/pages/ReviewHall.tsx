import { useState } from "react";
import { motion } from "framer-motion";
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
import { useGameStore, useAchievementStore } from "@/store";
import { generateImprovedAnswer, calculateScore, formatDuration } from "@/utils";
import type { Answer } from "@/types";

const scoreHistory = [
  { round: 1, score: 62 },
  { round: 2, score: 68 },
  { round: 3, score: 71 },
  { round: 4, score: 75 },
  { round: 5, score: 82 },
  { round: 6, score: 79 },
  { round: 7, score: 86 },
];

export default function ReviewHall() {
  const navigate = useNavigate();
  const { currentAnswers } = useGameStore();
  const { toggleFavorite, favorites } = useAchievementStore();

  const [selectedAnswer, setSelectedAnswer] = useState<Answer | null>(currentAnswers[0] || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showImproved, setShowImproved] = useState(false);
  const [improvedAnswer, setImprovedAnswer] = useState("");
  const [showExportModal, setShowExportModal] = useState(false);

  const answers = currentAnswers.length > 0 ? currentAnswers : generateMockAnswers();
  const currentDisplay = selectedAnswer || answers[0];

  const avgScore =
    answers.reduce((sum, a) => sum + calculateScore(a), 0) / Math.max(answers.length, 1);

  const radarData = [
    { subject: "逻辑思维", A: Math.round(answers.reduce((s, a) => s + a.logicScore, 0) / answers.length), fullMark: 100 },
    { subject: "语言表达", A: Math.round(answers.reduce((s, a) => s + a.expressionScore, 0) / answers.length), fullMark: 100 },
    { subject: "内容深度", A: Math.round(answers.reduce((s, a) => s + a.contentScore, 0) / answers.length), fullMark: 100 },
    { subject: "关键词命中", A: Math.round(
      answers.reduce(
        (s, a) => s + (a.hitKeywords.length / Math.max(6, 1)) * 100,
        0
      ) / answers.length
    ), fullMark: 100 },
    { subject: "应变能力", A: 78, fullMark: 100 },
    { subject: "专业度", A: 82, fullMark: 100 },
  ];

  const isFavorited = favorites.some((f) => f.id === currentDisplay?.id);

  function generateMockAnswers(): Answer[] {
    return [
      {
        id: "mock-1",
        sessionId: "mock-sess",
        questionId: "q-1",
        questionContent: "请介绍一次你遇到的最具挑战性的技术难题，你是如何解决的？",
        content: "在之前的项目中，我们面临了一个严重的性能问题...",
        duration: 95,
        hitKeywords: ["问题分析", "方案设计", "团队协作", "性能优化"],
        logicScore: 82,
        expressionScore: 78,
        contentScore: 85,
        aiFeedback: "回答整体不错，覆盖了问题的核心要点，展现了较强的问题分析和解决能力。建议可以在结果量化方面做得更具体一些。",
        isFavorite: false,
        audioData: Array.from({ length: 40 }, () => Math.random() * 0.8 + 0.2),
        createdAt: new Date().toISOString(),
      },
      {
        id: "mock-2",
        sessionId: "mock-sess",
        questionId: "q-2",
        questionContent: "React中的虚拟DOM是如何工作的？它和真实DOM有什么区别？",
        content: "虚拟DOM是React的核心概念之一...",
        duration: 78,
        hitKeywords: ["Diff算法", "Fiber架构", "性能优化"],
        logicScore: 88,
        expressionScore: 85,
        contentScore: 90,
        aiFeedback: "回答非常专业！准确阐述了虚拟DOM的工作原理和优势，展现了扎实的技术功底。",
        isFavorite: true,
        audioData: Array.from({ length: 40 }, () => Math.random() * 0.8 + 0.2),
        createdAt: new Date().toISOString(),
      },
      {
        id: "mock-3",
        sessionId: "mock-sess",
        questionId: "fu-1",
        questionContent: "你刚才提到的方案，如果资源只有一半，你会如何取舍？",
        content: "如果资源减半，我会优先保证核心功能的交付...",
        duration: 52,
        hitKeywords: ["优先级排序", "ROI分析"],
        logicScore: 75,
        expressionScore: 80,
        contentScore: 72,
        aiFeedback: "回答思路清晰，但可以补充更多具体的数据支撑和案例说明。",
        isFavorite: false,
        audioData: Array.from({ length: 40 }, () => Math.random() * 0.8 + 0.2),
        createdAt: new Date().toISOString(),
      },
    ];
  }

  const handleGenerateImproved = () => {
    if (currentDisplay) {
      setImprovedAnswer(generateImprovedAnswer(currentDisplay.questionContent, currentDisplay.content));
      setShowImproved(true);
    }
  };

  const handleExport = () => {
    setShowExportModal(true);
  };

  const downloadReport = (format: "json" | "txt") => {
    const report = {
      generatedAt: new Date().toISOString(),
      summary: {
        totalQuestions: answers.length,
        averageScore: Math.round(avgScore),
      },
      answers: answers.map((a) => ({
        question: a.questionContent,
        answer: a.content,
        scores: {
          logic: a.logicScore,
          expression: a.expressionScore,
          content: a.contentScore,
          overall: calculateScore(a),
        },
        keywords: a.hitKeywords,
        feedback: a.aiFeedback,
      })),
    };

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === "json") {
      content = JSON.stringify(report, null, 2);
      filename = `interview-report-${Date.now()}.json`;
      mimeType = "application/json";
    } else {
      content = `
面试练习报告
生成时间：${new Date().toLocaleString()}

=== 总体评估 ===
总答题数：${answers.length}
平均得分：${Math.round(avgScore)}分

${answers
  .map(
    (a, i) => `
--- 第 ${i + 1} 题 ---
问题：${a.questionContent}

你的回答：${a.content}

得分：逻辑 ${a.logicScore} | 表达 ${a.expressionScore} | 内容 ${a.contentScore} | 综合 ${calculateScore(a)}

命中关键词：${a.hitKeywords.join("、")}

AI点评：${a.aiFeedback}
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
            <h1 className="text-4xl font-bold mb-2">
              <span className="animate-gradient-text">复盘大厅</span>
            </h1>
            <p className="text-slate-400">回顾每一次作答，发现进步空间</p>
          </div>
          <div className="flex gap-3">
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
            { label: "已收藏", value: answers.filter((a) => a.isFavorite || isFavorited).length, icon: Star, color: "text-neon-pink" },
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
                  <LineChart data={scoreHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="round" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0F172A",
                        border: "1px solid #F59E0B",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#F59E0B" }}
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
              <h3 className="font-bold text-white mb-4 flex-shrink-0">答题记录</h3>
              <div className="space-y-3 overflow-y-auto flex-1 pr-2">
                {answers.map((answer, i) => (
                  <motion.button
                    key={answer.id}
                    whileHover={{ x: 4 }}
                    onClick={() => setSelectedAnswer(answer)}
                    className={`w-full text-left p-4 rounded-xl transition-all ${
                      selectedAnswer?.id === answer.id
                        ? "bg-neon-amber/10 border-2 border-neon-amber"
                        : "bg-slate-800/50 border-2 border-transparent hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-white line-clamp-2 flex-1">
                        <span className="text-neon-amber font-mono mr-2">#{i + 1}</span>
                        {answer.questionContent}
                      </p>
                      {(answer.isFavorite || isFavorited) && selectedAnswer?.id === answer.id && (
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
                    </div>
                  </motion.button>
                ))}
              </div>
            </NeonCard>
          </div>

          <div className="space-y-6">
            {currentDisplay && (
              <>
                <NeonCard color="cyan">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-bold text-white">回放录音</h3>
                    <button
                      onClick={() => toggleFavorite(currentDisplay)}
                      className={`p-2 rounded-lg transition-all ${
                        isFavorited
                          ? "text-neon-amber bg-neon-amber/10"
                          : "text-slate-400 hover:text-neon-amber hover:bg-neon-amber/10"
                      }`}
                    >
                      <Star className="w-5 h-5" fill={isFavorited ? "#F59E0B" : "none"} />
                    </button>
                  </div>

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
                        onClick={() => setIsPlaying(!isPlaying)}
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
                            style={{ width: isPlaying ? "60%" : "0%" }}
                          />
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">模拟回放</span>
                  </div>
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
                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    {currentDisplay.content}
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
              </>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={showExportModal} onClose={() => setShowExportModal(false)} title="导出练习报告">
        <p className="text-slate-400 mb-6">选择导出格式，报告将包含你本次练习的所有答题数据和AI点评。</p>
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
