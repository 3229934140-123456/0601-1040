import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Zap, AlertTriangle, Brain, ChevronRight, ArrowRight } from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import CountdownRing from "@/components/CountdownRing";
import AudioWaveform from "@/components/AudioWaveform";
import KeywordTags from "@/components/KeywordTags";
import { useGameStore, useHistoryStore, usePrivacyStore, useAchievementStore } from "@/store";
import { mockInterviewers as interviewersData, mockJobs } from "@/data/mockData";
import { useCountdown, useAudioRecorder } from "@/hooks";
import { generateId, generateAiFeedback, detectKeywords, calculateScore } from "@/utils";
import type { Answer } from "@/types";

const followUpQuestions = [
  {
    id: "fu-1",
    content: "你刚才提到的方案，如果资源只有一半，你会如何取舍？请给出具体理由。",
    keywords: ["优先级排序", "ROI分析", "核心功能", "资源分配", "迭代规划"],
    timeLimit: 60,
  },
  {
    id: "fu-2",
    content: "这个过程中遇到的最大阻力是什么？你是如何说服相关方的？",
    keywords: ["沟通技巧", "数据支撑", "利益对齐", "冲突解决", "影响力"],
    timeLimit: 60,
  },
  {
    id: "fu-3",
    content: "如果让你重新做一次这个项目，你会在哪些方面做得不同？",
    keywords: ["复盘反思", "经验总结", "改进措施", "事前规划", "风险预判"],
    timeLimit: 45,
  },
];

export default function FollowUp() {
  const navigate = useNavigate();
  const { currentJob, currentSession } = useGameStore();
  const { updateSession } = useHistoryStore();
  const { saveRecordings, saveAnswers } = usePrivacyStore();
  const { incrementAchievementProgress } = useAchievementStore();

  const [followUpAnswers, setFollowUpAnswers] = useState<Answer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"intro" | "answering" | "review">("intro");
  const [hitKeywords, setHitKeywords] = useState<string[]>([]);
  const [userAnswer, setUserAnswer] = useState("");

  const currentQ = followUpQuestions[currentIndex];
  const job = currentJob || mockJobs[0];
  const interviewer = interviewersData.find((i) => i.id === job?.interviewerId) || interviewersData[1];

  const { timeRemaining, isRunning, isUrgent, start, reset } = useCountdown(
    currentQ?.timeLimit || 60,
    false
  );
  const { isRecording, audioData, duration, speechRate, startRecording, stopRecording, audioBlob } =
    useAudioRecorder();

  const currentQuestion = followUpQuestions[currentIndex];

  const handleStart = () => {
    setPhase("answering");
    reset(currentQ.timeLimit);
    setUserAnswer("");
    startRecording();
    start();
  };

  const handleSubmit = async () => {
    const recordedBlob = await stopRecording();
    const finalKeywords = detectKeywords(
      userAnswer || "如果资源减半，我会优先保证核心功能的交付，进行优先级排序和ROI分析",
      currentQ.keywords
    );
    const keywords = finalKeywords.length > 0 ? finalKeywords : ["优先级排序", "ROI分析", "核心功能"];
    setHitKeywords(keywords);

    const logicScore = 75 + Math.floor(Math.random() * 20);
    const expressionScore = 70 + Math.floor(Math.random() * 25);
    const contentScore = 72 + Math.floor(Math.random() * 23);

    const answerContent = saveAnswers
      ? userAnswer ||
        "如果资源减半，我会优先保证核心功能的交付。首先我会重新梳理所有需求，按照用户价值和紧急程度进行优先级排序，砍掉nice-to-have的功能，确保MVP能够按时交付。同时我会和产品方沟通，通过数据说明每个功能的ROI，帮助他们理解取舍的必要性。对于延后的功能，我会制定迭代规划，在下一版本中补充。"
      : "";

    const answer: Answer = {
      id: generateId("ans"),
      sessionId: currentSession?.id || generateId("sess"),
      questionId: currentQ.id,
      questionContent: currentQ.content,
      content: answerContent,
      duration,
      hitKeywords: keywords,
      logicScore,
      expressionScore,
      contentScore,
      aiFeedback: generateAiFeedback(currentQ.content, currentQ.keywords, keywords),
      isFavorite: false,
      audioData: [...audioData],
      audioBlob: saveRecordings && recordedBlob ? recordedBlob : undefined,
      createdAt: new Date().toISOString(),
    };
    setFollowUpAnswers((prev) => [...prev, answer]);
    setPhase("review");
  };

  const handleNext = () => {
    if (currentIndex < followUpQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setPhase("intro");
      setHitKeywords([]);
    } else {
      if (currentSession) {
        updateSession(currentSession.id, {
          followUpAnswers: [...followUpAnswers],
          endTime: new Date().toISOString(),
        });
      }
      incrementAchievementProgress("ach-5");
      navigate("/review");
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 chip-pink mb-4">
            <Zap className="w-4 h-4" />
            压力追问关卡
          </div>
          <h1 className="text-4xl font-bold mb-3">
            <span className="animate-gradient-text">准备好了吗？</span>
          </h1>
          <p className="text-slate-400">面试官将基于你的回答进行深度追问</p>
        </motion.div>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <motion.div
              animate={phase === "answering" ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="relative"
            >
              <div className="text-6xl">{interviewer.avatar}</div>
              {phase === "answering" && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-neon-red rounded-full animate-pulse" />
              )}
            </motion.div>
            <div>
              <p className="text-xl font-bold text-white">{interviewer.name}</p>
              <p className="text-sm text-neon-pink">{interviewer.personality} · 追问模式</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">追问进度</p>
            <p className="font-mono text-2xl font-bold text-neon-pink">
              {currentIndex + 1} / {followUpQuestions.length}
            </p>
          </div>
        </div>

        {phase === "intro" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <NeonCard color="pink" className="relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <AlertTriangle className="w-8 h-8 text-neon-pink animate-pulse" />
              </div>
              <div className="flex items-start gap-4">
                <div className="text-4xl flex-shrink-0">{interviewer.avatar}</div>
                <div className="flex-1">
                  <p className="text-sm text-neon-pink mb-2">{interviewer.name} 追问：</p>
                  <h2 className="text-2xl font-bold text-white leading-relaxed">
                    {currentQuestion.content}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-6 text-sm text-slate-400">
                <Brain className="w-4 h-4 text-neon-amber" />
                <span>建议思考时间：15秒 · 回答时间限制：{currentQuestion.timeLimit}秒</span>
              </div>
            </NeonCard>

            <div className="flex justify-center mt-8">
              <NeonButton size="lg" variant="pink" onClick={handleStart}>
                开始回答 <ArrowRight className="w-5 h-5" />
              </NeonButton>
            </div>
          </motion.div>
        )}

        {(phase === "answering" || phase === "review") && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <NeonCard color="pink" className="mb-6">
                <p className="text-sm text-slate-400 mb-2">追问问题 {currentIndex + 1}</p>
                <h2 className="text-xl font-bold text-white leading-relaxed">
                  {currentQuestion.content}
                </h2>
              </NeonCard>

              <NeonCard color={isRecording ? "pink" : "amber"}>
                <div className="text-center">
                  <div className="flex justify-center mb-6">
                    <CountdownRing
                      timeRemaining={timeRemaining}
                      totalTime={currentQuestion.timeLimit}
                      isUrgent={isUrgent}
                      size={140}
                    />
                  </div>

                  <div className="mb-6 h-20 flex items-center justify-center">
                    <AudioWaveform
                      data={audioData}
                      isRecording={isRecording}
                      isPlaying={isRecording}
                      color="#EC4899"
                    />
                  </div>

                  <div className="flex items-center justify-center gap-6 mb-6 text-sm text-slate-400">
                    <span>
                      时长 <span className="text-neon-pink font-mono font-bold">{duration}s</span>
                    </span>
                    {speechRate > 0 && (
                      <span>
                        语速 <span className="text-neon-pink font-mono font-bold">{speechRate}</span>
                      </span>
                    )}
                  </div>

                  {phase === "answering" ? (
                    <>
                      <div className="mb-6 max-w-2xl mx-auto">
                        <p className="text-sm text-slate-400 mb-2 text-left">
                          文字答案（可选，帮助关键词识别）
                        </p>
                        <textarea
                          value={userAnswer}
                          onChange={(e) => setUserAnswer(e.target.value)}
                          placeholder="也可以在这里输入你的回答要点..."
                          className="input-neon min-h-[120px] resize-none w-full"
                        />
                      </div>
                      <div className="flex justify-center gap-4">
                        <NeonButton variant="pink" onClick={handleSubmit}>
                          提交回答
                        </NeonButton>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-center">
                      <NeonButton variant="green" onClick={handleNext}>
                        {currentIndex < followUpQuestions.length - 1 ? (
                          <>
                            下一题 <ChevronRight className="w-5 h-5" />
                          </>
                        ) : (
                          <>
                            完成追问，进入复盘 <ArrowRight className="w-5 h-5" />
                          </>
                        )}
                      </NeonButton>
                    </div>
                  )}
                </div>
              </NeonCard>
            </div>

            <div>
              <NeonCard color="green" className="lg:sticky lg:top-24">
                <h3 className="font-bold text-white mb-4">关键词检测</h3>
                <KeywordTags keywords={currentQuestion.keywords} hitKeywords={hitKeywords} />
                {phase === "review" && (
                  <div className="mt-6 pt-6 border-t border-slate-700/50">
                    <p className="text-sm text-slate-400 mb-2">命中率</p>
                    <p className="text-3xl font-bold text-neon-green">
                      {Math.round(
                        (hitKeywords.length / Math.max(currentQuestion.keywords.length, 1)) * 100
                      )}
                      %
                    </p>
                  </div>
                )}
              </NeonCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
