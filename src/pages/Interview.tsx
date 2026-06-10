import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Mic, MicOff, Lightbulb, Play, SkipForward, Volume2, Clock, AlertCircle } from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import CountdownRing from "@/components/CountdownRing";
import AudioWaveform from "@/components/AudioWaveform";
import KeywordTags from "@/components/KeywordTags";
import QuestionTypeBadge from "@/components/QuestionTypeBadge";
import { mockQuestions, mockInterviewers, mockJobs } from "@/data/mockData";
import { useGameStore, usePlayerStore, useHistoryStore, usePrivacyStore, useAchievementStore, useTrainingStore } from "@/store";
import { useCountdown, useAudioRecorder } from "@/hooks";
import { generateId, generateAiFeedback, generateImprovedAnswer, detectKeywords, shuffleArray, calculateScore } from "@/utils";
import type { Answer, Session } from "@/types";

export default function Interview() {
  const navigate = useNavigate();
  const { jobId = "job-1" } = useParams();
  const [searchParams] = useSearchParams();
  const practiceQuestionId = searchParams.get("practice");
  const {
    currentJob,
    setCurrentJob,
    setCurrentAnswers,
    addAnswer,
    setCurrentQuestion,
    phase,
    setPhase,
    questionIndex,
    setQuestionIndex,
    setCurrentSession,
  } = useGameStore();
  const { player } = usePlayerStore();
  const { addSession } = useHistoryStore();
  const { saveRecordings, saveAnswers } = usePrivacyStore();
  const { incrementAchievementProgress } = useAchievementStore();
  const { updateDailyTraining, getTodayTraining, incrementStreak, lastActiveDate } = useTrainingStore();

  const sessionIdRef = useRef(generateId("sess"));
  const scoreHistoryRef = useRef<{ round: number; score: number }[]>([]);
  const sourceRef = useRef<Session["source"]>(practiceQuestionId ? "warehouse-practice" : "normal");

  const job = currentJob || mockJobs.find((j) => j.id === jobId) || mockJobs[0];
  const jobQuestions = mockQuestions.filter((q) => q.jobId === job?.id).slice(0, 5);
  const baseQuestions = jobQuestions.length > 0 ? shuffleArray(jobQuestions) : shuffleArray(mockQuestions.slice(0, 5));

  const questions = useMemo(() => {
    if (!practiceQuestionId) return baseQuestions;
    const targetQ = mockQuestions.find((q) => q.id === practiceQuestionId);
    if (!targetQ) return baseQuestions;
    const filtered = baseQuestions.filter((q) => q.id !== targetQ.id);
    return [targetQ, ...filtered].slice(0, 5);
  }, [practiceQuestionId, baseQuestions]);

  const [currentQ, setCurrentQ] = useState<typeof questions[0]>(questions[0]);
  const [hitKeywords, setHitKeywords] = useState<string[]>([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [showStarGuide, setShowStarGuide] = useState(false);
  const [speechTip, setSpeechTip] = useState<string | null>(null);
  const [showPermissionError, setShowPermissionError] = useState(false);

  const { timeRemaining, isRunning, isFinished, isUrgent, start, reset } = useCountdown(
    currentQ?.timeLimit || 90,
    false
  );

  const {
    isRecording, isPaused, audioData, duration, speechRate, audioBlob, permissionError, startRecording, stopRecording, toggleRecording } =
    useAudioRecorder();

  useEffect(() => {
    if (!currentJob) setCurrentJob(job);
    setCurrentQ(questions[questionIndex] || questions[0]);
    setCurrentQuestion(questions[questionIndex] || questions[0]);
  }, [questionIndex]);

  useEffect(() => {
    if (currentQ) {
      reset(currentQ.timeLimit);
      setHitKeywords([]);
      setUserAnswer("");
      setSpeechTip(null);
    }
  }, [currentQ]);

  useEffect(() => {
    if (permissionError) {
      setShowPermissionError(true);
    }
  }, [permissionError]);

  useEffect(() => {
    if (isRecording && duration > 0) {
      if (speechRate > 200) {
        setSpeechTip("语速偏快，建议放慢节奏，让表达更清晰");
      } else if (speechRate < 80) {
          setSpeechTip("语速偏慢，可以适当加快，保持表达流畅");
      } else {
          setSpeechTip(null);
      }

      const keywords = detectKeywords(userAnswer, currentQ?.keywords || []);
      setHitKeywords(keywords);
    }
  }, [duration, speechRate, userAnswer]);

  useEffect(() => {
    if (isFinished && phase === "answering") {
      handleSubmitAnswer();
    }
  }, [isFinished]);

  useEffect(() => {
    if (phase === "answering" && !isRunning) {
      start();
    }
  }, [phase]);

  const interviewer = mockInterviewers.find((i) => i.id === job?.interviewerId) || mockInterviewers[0];

  const handleStartAnswer = async () => {
    setShowPermissionError(false);
    const success = await startRecording();
    if (success) {
      setPhase("answering");
      start();
    }
  };

  const handleSubmitAnswer = async () => {
    const recordedBlob = await stopRecording();
    if (!currentQ) return;

    const finalKeywords = detectKeywords(
      userAnswer || "这是一段模拟的回答内容，包含了问题分析和方案设计",
      currentQ.keywords
    );

    const logicScore = 60 + Math.floor(Math.random() * 35);
    const expressionScore = 60 + Math.floor(Math.random() * 35);
    const contentScore = 60 + Math.floor((finalKeywords.length / Math.max(currentQ.keywords.length, 1)) * 40);
    const totalScore = calculateScore({ logicScore, expressionScore, contentScore });

    scoreHistoryRef.current.push({
      round: questionIndex + 1,
      score: totalScore,
    });

    if (finalKeywords.length >= 5) {
      incrementAchievementProgress("ach-3", finalKeywords.length >= 5 ? 5 : finalKeywords.length);
    }
    if (expressionScore >= 90) {
      incrementAchievementProgress("ach-4");
    }

    const answerContent = saveAnswers
      ? userAnswer ||
        "在之前的项目中，我遇到过类似的挑战。当时我们团队面临一个性能瓶颈问题，我负责牵头分析和优化。通过深入分析代码，我发现了主要问题所在，然后设计了一套优化方案，包括使用缓存机制和异步处理。最终成功将响应时间降低了60%，用户体验得到了显著提升。"
      : "";

    const improvedAnswer = saveAnswers
      ? generateImprovedAnswer(currentQ.content, answerContent)
      : undefined;

    const answer: Answer = {
      id: generateId("ans"),
      sessionId: sessionIdRef.current,
      questionId: currentQ.id,
      questionContent: currentQ.content,
      content: answerContent,
      duration,
      hitKeywords: finalKeywords.length > 0 ? finalKeywords : ["问题分析", "方案设计", "团队协作"],
      logicScore,
      expressionScore,
      contentScore,
      aiFeedback: generateAiFeedback(
        currentQ.content,
        currentQ.keywords,
        finalKeywords.length > 0 ? finalKeywords : ["问题分析", "方案设计"]
      ),
      isFavorite: false,
      audioData: [...audioData],
      audioBlob: saveRecordings && recordedBlob ? recordedBlob : undefined,
      improvedAnswer,
      createdAt: new Date().toISOString(),
    };

    addAnswer(answer);
    setHitKeywords(answer.hitKeywords);
    setPhase("review");

    const today = new Date().toISOString().split("T")[0];
    const todayTraining = getTodayTraining();
    const newCount = (todayTraining?.questionsCount || 0) + 1;
    
    updateDailyTraining(today, {
      questionsCount: newCount,
    });

    if (newCount >= 3 && !todayTraining?.completed) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      if (lastActiveDate === yesterday || lastActiveDate === today) {
        incrementStreak();
      } else {
        incrementStreak();
      }
    }

    incrementAchievementProgress("ach-1");
    incrementAchievementProgress("ach-6");
  };

  const handleNextQuestion = () => {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      setPhase("thinking");
    } else {
      const { currentAnswers } = useGameStore.getState();
      const totalScore = currentAnswers.length > 0
        ? Math.round(currentAnswers.reduce((sum, a) => sum + calculateScore(a), 0) / currentAnswers.length)
        : 0;

      const session: Session = {
        id: sessionIdRef.current,
        playerId: player?.id || "player-1",
        jobId: job.id,
        jobTitle: job.title,
        interviewerName: interviewer.name,
        interviewerAvatar: interviewer.avatar,
        startTime: new Date(Date.now() - duration * 1000 * questions.length).toISOString(),
        endTime: new Date().toISOString(),
        totalScore,
        answers: currentAnswers,
        followUpAnswers: [],
        scoreHistory: scoreHistoryRef.current,
        source: sourceRef.current,
        sourceQuestionId: practiceQuestionId || undefined,
      };

      addSession(session);
      setCurrentSession(session);
      setCurrentAnswers([]);
      setQuestionIndex(0);
      setPhase("idle");

      incrementAchievementProgress("ach-1");
      incrementAchievementProgress("ach-2");

      navigate("/followup");
    }
  };

  if (!currentQ) return null;

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="text-4xl">{interviewer.avatar}</div>
            <div>
              <p className="font-bold text-white">{interviewer.name}</p>
              <p className="text-xs text-slate-400">{job.title} · {interviewer.personality}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-slate-400">进度</p>
              <p className="font-mono text-neon-amber font-bold">
                {questionIndex + 1} / {questions.length}
              </p>
            </div>
          </div>
        </div>

        {showPermissionError && permissionError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 glass-card neon-border-red rounded-xl p-4 border border-neon-red/50"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-neon-red flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-neon-red font-bold mb-1">麦克风权限问题</p>
                <p className="text-sm text-slate-400">{permissionError}</p>
                <button
                  onClick={() => setShowPermissionError(false)}
                  className="mt-2 text-sm text-neon-amber hover:underline"
                >
                  我知道了
                </button>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <NeonCard color="cyan" className="relative">
              <div className="absolute top-4 right-4">
                <QuestionTypeBadge type={currentQ.type} />
              </div>

              <div className="pt-4">
                <p className="text-xs text-slate-400 mb-2">第 {questionIndex + 1} 题</p>
                <h2 className="text-2xl font-bold text-white mb-6 leading-relaxed">
                  {currentQ.content}
                </h2>

                <AnimatePresence>
                  {showStarGuide && currentQ.starTemplate && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="glass-card neon-border-purple rounded-lg p-4 mb-4"
                    >
                      <p className="text-sm font-bold text-neon-purple mb-3 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        STAR 表达框架引导
                      </p>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-neon-amber font-bold">S - Situation</p>
                          <p className="text-slate-400">{currentQ.starTemplate.situation}</p>
                        </div>
                        <div>
                          <p className="text-neon-green font-bold">T - Task</p>
                          <p className="text-slate-400">{currentQ.starTemplate.task}</p>
                        </div>
                        <div>
                          <p className="text-neon-pink font-bold">A - Action</p>
                          <p className="text-slate-400">{currentQ.starTemplate.action}</p>
                        </div>
                        <div>
                          <p className="text-neon-cyan font-bold">R - Result</p>
                          <p className="text-slate-400">{currentQ.starTemplate.result}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => setShowStarGuide(!showStarGuide)}
                    className="chip-purple cursor-pointer hover:shadow-neon-purple transition-all"
                  >
                    <Lightbulb className="w-3 h-3" />
                    {showStarGuide ? "隐藏STAR引导" : "显示STAR引导"}
                  </button>
                </div>
              </div>
            </NeonCard>

            {phase === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <NeonButton size="lg" onClick={() => setPhase("thinking")}>
                  <Play className="w-5 h-5" />
                  准备好了，开始答题
                </NeonButton>
              </motion.div>
            )}

            {phase === "thinking" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card neon-border rounded-xl p-6 text-center"
              >
                <Clock className="w-12 h-12 text-neon-amber mx-auto mb-4" />
                <p className="text-xl font-bold text-white mb-2">思考时间</p>
                <p className="text-slate-400 mb-6">理清思路，组织好答案结构，准备好了就开始录制</p>
                <div className="flex justify-center gap-4">
                  <NeonButton variant="purple" onClick={() => setPhase("idle")}>
                    返回看题
                  </NeonButton>
                  <NeonButton variant="green" onClick={handleStartAnswer}>
                    <Mic className="w-5 h-5" />
                    开始作答
                  </NeonButton>
                </div>
              </motion.div>
            )}

            {(phase === "answering" || phase === "review") && (
              <NeonCard color={isRecording ? "pink" : "amber"}>
                <div className="text-center">
                  <div className="flex justify-center mb-6">
                    <CountdownRing
                      timeRemaining={timeRemaining}
                      totalTime={currentQ.timeLimit}
                      isUrgent={isUrgent}
                    />
                  </div>

                  <div className="mb-6 h-24 flex items-center justify-center">
                    <AudioWaveform
                      data={audioData}
                      isRecording={isRecording}
                      isPlaying={isRecording}
                      color={isRecording ? "#EC4899" : "#F59E0B"}
                    />
                  </div>

                  <div className="flex items-center justify-center gap-4 mb-4">
                    <span className="text-sm text-slate-400">
                      已录制 <span className="text-neon-amber font-mono font-bold">{duration}s</span>
                    </span>
                    {speechRate > 0 && (
                      <span className="text-sm text-slate-400">
                        语速 <span className="text-neon-green font-mono font-bold">{speechRate}字/分</span>
                      </span>
                    )}
                  </div>

                  {isPaused && (
                    <div className="text-neon-amber text-sm mb-4">
                      ⏸ 录音已暂停
                    </div>
                  )}

                  {speechTip && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-center gap-2 text-sm text-neon-amber mb-4"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {speechTip}
                    </motion.div>
                  )}

                  <div className="flex justify-center gap-4">
                    {phase === "answering" && (
                      <>
                        <NeonButton
                          variant={isRecording ? "pink" : "green"}
                          onClick={toggleRecording}
                        >
                          {isRecording ? (
                            <>
                              <MicOff className="w-5 h-5" />
                              暂停录制
                            </>
                          ) : (
                            <>
                              <Mic className="w-5 h-5" />
                              继续录制
                            </>
                          )}
                        </NeonButton>
                        <NeonButton onClick={handleSubmitAnswer}>
                          <SkipForward className="w-5 h-5" />
                          提交答案
                        </NeonButton>
                      </>
                    )}
                    {phase === "review" && (
                      <NeonButton variant="green" onClick={handleNextQuestion}>
                        {questionIndex < questions.length - 1 ? "下一题 →" : "进入追问关卡 →"}
                      </NeonButton>
                    )}
                  </div>
                </div>

                {phase === "answering" && (
                  <div className="mt-6">
                    <label className="text-sm text-slate-400 mb-2 block">
                      文字答案（可选，帮助关键词识别）
                    </label>
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="也可以在这里输入你的回答要点..."
                      className="input-neon min-h-[100px] resize-none"
                    />
                  </div>
                )}
              </NeonCard>
            )}
          </div>

          <div className="space-y-6">
            <NeonCard color="green" className="lg:sticky lg:top-24">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-neon-green" />
                关键词命中
              </h3>
              <KeywordTags keywords={currentQ.keywords} hitKeywords={hitKeywords} />

              {phase === "review" && (
                <div className="mt-6 pt-6 border-t border-slate-700/50">
                  <div className="text-center mb-4">
                    <p className="text-sm text-slate-400 mb-1">命中率</p>
                    <p className="text-3xl font-bold text-neon-green">
                      {Math.round((hitKeywords.length / Math.max(currentQ.keywords.length, 1)) * 100)}%
                    </p>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(hitKeywords.length / Math.max(currentQ.keywords.length, 1)) * 100}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-neon-green to-neon-cyan rounded-full"
                      style={{ boxShadow: "0 0 10px #10B981" }}
                    />
                  </div>
                </div>
              )}
            </NeonCard>

            {phase === "review" && (
              <NeonCard color="purple">
                <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-neon-purple" />
                  AI 实时点评
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  回答已提交，进入追问关卡后查看详细点评
                </p>
              </NeonCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
