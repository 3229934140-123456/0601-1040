import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Library,
  Star,
  BookOpen,
  Search,
  Calendar,
  CheckCircle2,
  Play,
  Bookmark,
  Folder,
  Clock,
  Flame,
  Target,
  ChevronRight,
  Trash2,
  Plus,
} from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import ProgressBar from "@/components/ProgressBar";
import KeywordTags from "@/components/KeywordTags";
import { mockQuestions, mockJobs } from "@/data/mockData";
import {
  useAchievementStore,
  useTrainingStore,
  useGameStore,
  useHistoryStore,
  usePrivacyStore,
} from "@/store";
import { calculateScore, shuffleArray } from "@/utils";
import type { Question } from "@/types";

const questionCategories = [
  { id: "all", label: "全部", icon: Library },
  { id: "behavioral", label: "行为面试", icon: BookOpen },
  { id: "technical", label: "技术面试", icon: Folder },
  { id: "situational", label: "情景面试", icon: Clock },
  { id: "stress", label: "压力面试", icon: Star },
];

const excellentExamples = [
  {
    id: "ex-1",
    title: "如何介绍自己最有成就感的项目",
    industry: "互联网",
    keywords: ["STAR法则", "数据量化", "个人贡献", "团队协作"],
    difficulty: 3,
    content: "在之前的电商平台重构项目中，我担任前端技术负责人。【S】当时系统面临首屏加载慢、用户流失率高的问题，业务方要求3个月内完成优化。【T】我的任务是牵头性能优化方案设计与落地，目标是首屏加载时间从5秒降至2秒以内。【A】我首先通过Chrome DevTools和Lighthouse做了全面的性能分析，定位了三个核心瓶颈：1）未做代码分割导致首屏包体过大；2）图片资源未做WebP格式转换和懒加载；3）非关键脚本阻塞渲染。针对这些问题，我制定了分阶段优化方案：第一阶段引入React.lazy和Suspense实现路由级代码分割；第二阶段搭建图片自动化处理流水线，统一转WebP并生成多尺寸响应式图片；第三阶段将第三方统计脚本改为异步加载并添加defer属性。同时我还搭建了性能监控看板，每次部署自动采集性能指标。【R】最终首屏加载时间降至1.2秒，用户跳出率降低了35%，项目组获得了公司季度最佳技术团队奖，我个人也因此晋升为高级前端工程师。",
  },
  {
    id: "ex-2",
    title: "回答'你最大的缺点是什么'的模板",
    industry: "通用",
    keywords: ["真诚", "改进措施", "成长心态", "具体案例"],
    difficulty: 2,
    content: "我以前的一个缺点是过于追求细节完美，有时候会在一些非核心功能上花费太多时间打磨，导致整体项目进度受到影响。比如在做一个后台管理系统时，我花了整整一周时间去优化表格组件的列宽拖拽交互，而忽略了更重要的权限模块开发。后来我意识到这个问题，开始学习使用MoSCoW优先级排序法，在每个迭代开始前先和产品经理明确Must-have、Should-have、Could-have和Won't-have的需求。现在我会先用80%的时间完成核心功能，再用剩下20%的时间做体验优化，既保证了项目进度，又能在关键细节上做精做细。这个改变让我的交付效率提升了约40%，最近两个季度的项目交付率都是100%。",
  },
  {
    id: "ex-3",
    title: "数据库索引优化的系统回答",
    industry: "技术",
    keywords: ["B+树原理", "最左前缀", "覆盖索引", "索引失效场景"],
    difficulty: 4,
    content: "数据库索引优化我一般从以下几个维度系统分析：首先理解索引底层数据结构，MySQL InnoDB使用B+树作为索引结构，特点是多路平衡查找树、叶子节点有序链表、非叶子节点只存索引键。基于这个结构特性，优化时要遵循最左前缀匹配原则，联合索引要区分度高的列放前面。其次是覆盖索引的应用，当查询字段能完全通过索引获取时就不需要回表，比如SELECT id, name FROM user WHERE status = 1，如果建立(status, name)联合索引就能直接从索引拿到数据。然后要注意索引失效的常见场景：1）在索引列上使用函数或表达式运算；2）隐式类型转换，比如字符串类型的字段用数字查询；3）使用LIKE '%xxx'前缀模糊查询；4）OR条件两边没有都建索引；5）范围查询之后的列无法用到索引。最后还要结合慢查询日志和EXPLAIN分析实际执行计划，重点关注type列（是否是range或ref级别）、key列（实际用的索引）、rows列（扫描行数）、Extra列（是否Using filesort或Using temporary）。举个实际案例，我曾优化过一个用户列表查询，原来的SQL是SELECT * FROM users WHERE status = 1 AND created_at > '2024-01-01' ORDER BY id DESC LIMIT 10000, 20，通过EXPLAIN发现Using filesort，优化方案是建立(status, created_at, id)联合索引，把ORDER BY的排序也通过索引完成，查询时间从2.3秒降到了0.02秒。",
  },
  {
    id: "ex-4",
    title: "如何应对'你还有什么问题要问吗'",
    industry: "通用",
    keywords: ["反向提问", "岗位了解", "团队文化", "职业发展"],
    difficulty: 2,
    content: "面对这个问题，我会根据面试阶段和已获取的信息灵活提问，核心原则是：不问百度能查到的、不问薪资福利（除非HR主动提）、不问负面问题、要问能体现思考深度的问题。如果是技术一面，我会问：1）团队目前在技术栈选型上有什么考量？比如为什么选择用React而不是Vue？2）这个岗位所属的业务线目前面临的最大技术挑战是什么？3）团队的代码Review流程是怎样的？对新人有什么代码规范要求？如果是主管面，我会重点问发展相关的：1）这个岗位在团队中的定位是什么？期望我入职后3个月和6个月分别达成什么目标？2）团队的晋升机制是怎样的？上一位晋升到下一级的同事用了多久？3）团队在人才培养上有什么投入？比如是否有技术分享、外出培训的机会？如果是终面HR，我会问文化和个人成长：1）公司在这个业务线的长期规划是什么？未来1-2年有什么战略目标？2）团队现在的人员构成是怎样的？新人进去会有导师带吗？3）我过往的哪些经验和能力您觉得最匹配这个岗位？还有哪些方面需要我入职后重点提升？最后不管对方怎么回答，都要真诚表示感谢，体现自己对机会的重视。",
  },
];

const quickTrainingPlans = [
  {
    id: "plan-1",
    title: "行为面试专项",
    desc: "10道经典行为面试题，练习STAR表达",
    count: 10,
    color: "amber" as const,
    questionIds: mockQuestions.filter((q) => q.type === "behavioral").slice(0, 10).map((q) => q.id),
  },
  {
    id: "plan-2",
    title: "自我介绍模板",
    desc: "3分钟完美自我介绍，展示个人亮点",
    count: 5,
    color: "green" as const,
    questionIds: mockQuestions.filter((q) => q.content.includes("介绍") || q.content.includes("自己")).slice(0, 5).map((q) => q.id),
  },
  {
    id: "plan-3",
    title: "压力面试挑战",
    desc: "极限压力测试训练，提升应变能力",
    count: 8,
    color: "pink" as const,
    questionIds: mockQuestions.filter((q) => q.type === "stress").slice(0, 8).map((q) => q.id),
  },
];

export default function Warehouse() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"questions" | "examples" | "favorites" | "training">("questions");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExample, setSelectedExample] = useState<typeof excellentExamples[0] | null>(null);

  const { favorites, toggleFavorite, toggleExampleFavorite, exampleFavorites } = useAchievementStore();
  const { getTodayTraining, streak, updateDailyTraining, dailyTrainings } = useTrainingStore();
  const { setCurrentJob, setCurrentAnswers, setCurrentQuestion, setPhase, setQuestionIndex } = useGameStore();
  const { sessions } = useHistoryStore();
  const { saveAnswers } = usePrivacyStore();

  const todayTraining = getTodayTraining();
  const today = new Date().toISOString().split("T")[0];

  const weekDays = useMemo(() => {
    const days = [];
    const dayNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - date.getDay() + i);
      const dateStr = date.toISOString().split("T")[0];
      const training = dailyTrainings[dateStr];
      const isToday = dateStr === today;
      const isPast = date < new Date(today);
      const target = i === 0 || i === 6 ? 5 : 3;
      const count = training?.questionsCount || 0;
      const done = training?.completed || (isPast && count >= target);

      days.push({
        day: dayNames[i],
        date: dateStr,
        done,
        count,
        target,
        isToday,
        isPast,
      });
    }
    return days;
  }, [dailyTrainings, today]);

  const weekProgress = weekDays.filter((d) => d.done).length;

  const filteredQuestions = mockQuestions.filter((q) => {
    const matchCategory = selectedCategory === "all" || q.type === selectedCategory;
    const matchSearch = !searchQuery || q.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const favoriteExamples = excellentExamples.filter((ex) => exampleFavorites.includes(ex.id));

  const handlePracticeQuestion = (question: Question) => {
    const job = mockJobs.find((j) => j.id === question.jobId) || mockJobs[0];
    setCurrentJob(job);
    setCurrentAnswers([]);
    setCurrentQuestion(question);
    setQuestionIndex(0);
    setPhase("idle");
    navigate(`/interview/${job.id}?practice=${question.id}`);
  };

  const handleStartTraining = (questionIds: string[]) => {
    const questions = mockQuestions.filter((q) => questionIds.includes(q.id));
    if (questions.length === 0) return;
    const job = mockJobs.find((j) => j.id === questions[0].jobId) || mockJobs[0];
    setCurrentJob(job);
    setCurrentAnswers([]);
    setCurrentQuestion(questions[0]);
    setQuestionIndex(0);
    setPhase("idle");
    navigate(`/interview/${job.id}`);
  };

  const handlePracticeToday = () => {
    const unAnsweredQuestions = shuffleArray(mockQuestions).slice(0, 3);
    if (unAnsweredQuestions.length === 0) return;
    const job = mockJobs[0];
    setCurrentJob(job);
    setCurrentAnswers([]);
    setCurrentQuestion(unAnsweredQuestions[0]);
    setQuestionIndex(0);
    setPhase("idle");
    navigate(`/interview/${job.id}`);
  };

  const totalAnswers = sessions.reduce((sum, s) => sum + s.answers.length, 0);
  const totalSessions = sessions.length;

  const tabs = [
    { id: "questions", label: "问题题库", icon: Library, count: mockQuestions.length },
    { id: "examples", label: "优秀示例", icon: Star, count: excellentExamples.length },
    { id: "favorites", label: "我的收藏", icon: Bookmark, count: favorites.length + exampleFavorites.length },
    { id: "training", label: "每日训练", icon: Calendar, count: weekProgress },
  ] as const;

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl font-bold mb-3">
            <span className="animate-gradient-text">素材仓库</span>
          </h1>
          <p className="text-slate-400">积累面试素材，厚积薄发</p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${
                  isActive
                    ? "bg-neon-amber/20 border-2 border-neon-amber text-neon-amber shadow-neon-amber"
                    : "bg-slate-800/50 border-2 border-transparent text-slate-400 hover:text-white hover:border-slate-600"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-slate-700/50">
                  {tab.count}
                </span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "questions" && (
            <motion.div
              key="questions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-6 space-y-4">
                <div className="relative max-w-md mx-auto">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索题目..."
                    className="input-neon pl-12"
                  />
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {questionCategories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = selectedCategory === cat.id;
                    return (
                      <motion.button
                        key={cat.id}
                        whileHover={{ scale: 1.05 }}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          isActive
                            ? "bg-neon-green/20 text-neon-green border border-neon-green/50"
                            : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:border-slate-500"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {cat.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredQuestions.map((q, i) => (
                  <motion.div
                    key={q.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="group"
                  >
                    <NeonCard color={i % 3 === 0 ? "amber" : i % 3 === 1 ? "green" : "purple"}>
                      <div className="flex items-start justify-between mb-3">
                        <span className="chip">{q.type === "behavioral" ? "行为面" : q.type === "technical" ? "技术面" : q.type === "situational" ? "情景面" : "压力面"}</span>
                        <span className="text-xs text-slate-500">{q.timeLimit}s</span>
                      </div>
                      <p className="text-white font-medium mb-4 line-clamp-3 group-hover:text-neon-amber transition-colors">
                        {q.content}
                      </p>
                      <div className="mb-4">
                        <KeywordTags keywords={q.keywords.slice(0, 4)} hitKeywords={[]} />
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                        <span className="text-xs text-slate-500">关键词: {q.keywords.length}个</span>
                        <NeonButton
                          size="sm"
                          variant="green"
                          onClick={() => handlePracticeQuestion(q)}
                        >
                          <Play className="w-3 h-3" />
                          练习
                        </NeonButton>
                      </div>
                    </NeonCard>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "examples" && (
            <motion.div
              key="examples"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {excellentExamples.map((ex, i) => {
                  const isFavorited = exampleFavorites.includes(ex.id);
                  return (
                    <motion.div
                      key={ex.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <NeonCard color={isFavorited ? "pink" : "amber"} className="h-full">
                        <div className="flex items-start justify-between mb-3">
                          <span className="chip-green">{ex.industry}</span>
                          <div className="flex">
                            {Array.from({ length: ex.difficulty }).map((_, si) => (
                              <Star key={si} className="w-3.5 h-3.5 text-neon-amber" fill="#F59E0B" />
                            ))}
                          </div>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-3">{ex.title}</h3>
                        <div className="mb-4">
                          <KeywordTags keywords={ex.keywords} hitKeywords={ex.keywords} />
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-700/50 gap-2">
                          <NeonButton
                            size="sm"
                            variant="purple"
                            onClick={() => setSelectedExample(ex)}
                          >
                            <BookOpen className="w-3 h-3" />
                            查看详情
                          </NeonButton>
                          <NeonButton
                            size="sm"
                            variant={isFavorited ? "pink" : "amber"}
                            onClick={() => toggleExampleFavorite(ex.id)}
                          >
                            <Star className="w-3 h-3" fill={isFavorited ? "#EC4899" : "none"} />
                            {isFavorited ? "已收藏" : "收藏"}
                          </NeonButton>
                        </div>
                      </NeonCard>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === "favorites" && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {favorites.length > 0 || favoriteExamples.length > 0 ? (
                <div className="space-y-8">
                  {favoriteExamples.length > 0 && (
                    <div>
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Star className="w-5 h-5 text-neon-amber" />
                        收藏的优秀示例 ({favoriteExamples.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {favoriteExamples.map((ex, i) => {
                          const isFavorited = exampleFavorites.includes(ex.id);
                          return (
                            <motion.div
                              key={ex.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.05 }}
                            >
                              <NeonCard color="pink">
                                <div className="flex items-start justify-between mb-3">
                                  <span className="chip-green">{ex.industry}</span>
                                  <button
                                    onClick={() => toggleExampleFavorite(ex.id)}
                                    className="p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors"
                                    title="取消收藏"
                                  >
                                    <Trash2 className="w-4 h-4 text-slate-400 hover:text-neon-red" />
                                  </button>
                                </div>
                                <h3 className="text-lg font-bold text-white mb-3">{ex.title}</h3>
                                <div className="mb-4">
                                  <KeywordTags keywords={ex.keywords} hitKeywords={ex.keywords} />
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                                  <NeonButton
                                    size="sm"
                                    variant="purple"
                                    onClick={() => setSelectedExample(ex)}
                                  >
                                    <BookOpen className="w-3 h-3" />
                                    查看详情
                                  </NeonButton>
                                </div>
                              </NeonCard>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {favorites.length > 0 && (
                    <div>
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Bookmark className="w-5 h-5 text-neon-pink" />
                        收藏的作答记录 ({favorites.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {favorites.map((fav, i) => (
                          <motion.div
                            key={fav.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                          >
                            <NeonCard color="pink">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <Star className="w-4 h-4 text-neon-amber" fill="#F59E0B" />
                                  <span className="text-sm font-mono text-neon-pink">
                                    {calculateScore(fav)}分
                                  </span>
                                </div>
                                <button
                                  onClick={() => toggleFavorite(fav)}
                                  className="p-1.5 rounded-lg hover:bg-slate-700/50 transition-colors"
                                  title="取消收藏"
                                >
                                  <Trash2 className="w-4 h-4 text-slate-400 hover:text-neon-red" />
                                </button>
                              </div>
                              <p className="text-white font-medium mb-3 line-clamp-2">
                                {fav.questionContent}
                              </p>
                              {saveAnswers ? (
                                <p className="text-sm text-slate-400 line-clamp-3 mb-4">
                                  {fav.content}
                                </p>
                              ) : (
                                <p className="text-sm text-slate-500 mb-4 italic">
                                  [文字答案已隐藏]
                                </p>
                              )}
                              <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                                <span className="text-xs text-slate-500">
                                  {new Date(fav.createdAt).toLocaleDateString()}
                                </span>
                                <NeonButton
                                  size="sm"
                                  variant="purple"
                                  onClick={() => navigate("/review")}
                                >
                                  查看复盘
                                </NeonButton>
                              </div>
                            </NeonCard>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-20">
                  <Bookmark className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 text-lg mb-2">还没有收藏的内容</p>
                  <p className="text-slate-500 text-sm mb-6">
                    在复盘时点击星标或在优秀示例中点击收藏
                  </p>
                  <div className="flex justify-center gap-3">
                    <NeonButton onClick={() => setActiveTab("examples")}>
                      <Star className="w-4 h-4" />
                      浏览优秀示例
                    </NeonButton>
                    <NeonButton variant="purple" onClick={() => navigate("/review")}>
                      去复盘
                    </NeonButton>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "training" && (
            <motion.div
              key="training"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                  <NeonCard color="cyan">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-neon-cyan/20 flex items-center justify-center">
                        <Flame className="w-6 h-6 text-neon-cyan" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">连续打卡</p>
                        <p className="text-3xl font-bold text-neon-cyan">{streak}天</p>
                      </div>
                    </div>
                  </NeonCard>
                  <NeonCard color="green">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-neon-green/20 flex items-center justify-center">
                        <Target className="w-6 h-6 text-neon-green" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">今日进度</p>
                        <p className="text-3xl font-bold text-neon-green">
                          {todayTraining?.questionsCount || 0}/{todayTraining?.targetCount || 3}
                        </p>
                      </div>
                    </div>
                  </NeonCard>
                  <NeonCard color="amber">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-neon-amber/20 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-neon-amber" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">累计答题</p>
                        <p className="text-3xl font-bold text-neon-amber">{totalAnswers}道</p>
                      </div>
                    </div>
                  </NeonCard>
                </div>

                <NeonCard color="cyan" className="mb-8">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-neon-cyan" />
                        本周训练计划
                      </h3>
                      <p className="text-sm text-slate-400 mt-1">
                        坚持每日练习，面试能力稳步提升
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-slate-400">本周完成度</p>
                        <p className="text-3xl font-bold text-neon-green">
                          {Math.round((weekProgress / 7) * 100)}%
                        </p>
                      </div>
                      <NeonButton
                        variant="green"
                        onClick={handlePracticeToday}
                        disabled={todayTraining?.completed}
                      >
                        {todayTraining?.completed ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            今日已完成
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            今日练{todayTraining?.targetCount || 3}题
                          </>
                        )}
                      </NeonButton>
                    </div>
                  </div>

                  <ProgressBar
                    value={weekProgress}
                    max={7}
                    color="green"
                    showPercent
                    height="h-3"
                  />

                  <div className="grid grid-cols-7 gap-3 mt-8">
                    {weekDays.map((day, i) => (
                      <motion.div
                        key={day.date}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`p-4 rounded-xl text-center transition-all ${
                          day.isToday
                            ? "bg-neon-amber/10 border-2 border-neon-amber shadow-neon-amber"
                            : day.done
                            ? "bg-neon-green/10 border-2 border-neon-green"
                            : "bg-slate-800/50 border-2 border-slate-700"
                        }`}
                      >
                        <p className={`text-sm font-bold mb-2 ${day.isToday ? "text-neon-amber" : "text-white"}`}>
                          {day.day}
                        </p>
                        {day.done ? (
                          <CheckCircle2 className="w-8 h-8 text-neon-green mx-auto" />
                        ) : (
                          <div className="text-2xl font-mono mb-1">
                            <span className={day.count > 0 ? "text-neon-amber" : "text-slate-500"}>
                              {day.count}
                            </span>
                            <span className="text-slate-600">/{day.target}</span>
                          </div>
                        )}
                        <p className="text-xs text-slate-500 mt-1">
                          {day.isToday
                            ? "今天"
                            : day.done
                            ? "已完成"
                            : day.count > 0
                            ? "进行中"
                            : "未开始"}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </NeonCard>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {quickTrainingPlans.map((plan, i) => (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <NeonCard color={plan.color}>
                        <h3 className="text-lg font-bold text-white mb-2">{plan.title}</h3>
                        <p className="text-sm text-slate-400 mb-4">{plan.desc}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">{plan.count} 道题目</span>
                          <NeonButton
                            size="sm"
                            variant={plan.color}
                            onClick={() => handleStartTraining(plan.questionIds)}
                          >
                            <Play className="w-3 h-3" />
                            开始训练
                          </NeonButton>
                        </div>
                      </NeonCard>
                    </motion.div>
                  ))}
                </div>

                {totalSessions > 0 && (
                  <div className="mt-8">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-neon-purple" />
                      训练数据统计
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <NeonCard color="purple">
                        <p className="text-sm text-slate-400 mb-1">完成场次</p>
                        <p className="text-2xl font-bold text-neon-purple">{totalSessions}</p>
                      </NeonCard>
                      <NeonCard color="amber">
                        <p className="text-sm text-slate-400 mb-1">答题总数</p>
                        <p className="text-2xl font-bold text-neon-amber">{totalAnswers}</p>
                      </NeonCard>
                      <NeonCard color="green">
                        <p className="text-sm text-slate-400 mb-1">平均得分</p>
                        <p className="text-2xl font-bold text-neon-green">
                          {totalSessions > 0
                            ? Math.round(
                                sessions.reduce((sum, s) => sum + s.totalScore, 0) / totalSessions
                              )
                            : 0}
                        </p>
                      </NeonCard>
                      <NeonCard color="pink">
                        <p className="text-sm text-slate-400 mb-1">最佳分数</p>
                        <p className="text-2xl font-bold text-neon-pink">
                          {totalSessions > 0 ? Math.max(...sessions.map((s) => s.totalScore)) : 0}
                        </p>
                      </NeonCard>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selectedExample && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedExample(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-neon-deep border-2 border-neon-amber rounded-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-700/50 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="chip-green">{selectedExample.industry}</span>
                    <div className="flex">
                      {Array.from({ length: selectedExample.difficulty }).map((_, si) => (
                        <Star key={si} className="w-4 h-4 text-neon-amber" fill="#F59E0B" />
                      ))}
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-white">{selectedExample.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedExample(null)}
                  className="text-slate-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
                <div className="mb-6">
                  <h4 className="text-sm font-bold text-neon-amber mb-3 flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    关键词
                  </h4>
                  <KeywordTags keywords={selectedExample.keywords} hitKeywords={selectedExample.keywords} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neon-green mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    参考回答
                  </h4>
                  <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/50 rounded-xl p-6">
                    {selectedExample.content}
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-slate-700/50 flex justify-end gap-3">
                <NeonButton
                  variant={exampleFavorites.includes(selectedExample.id) ? "pink" : "amber"}
                  onClick={() => toggleExampleFavorite(selectedExample.id)}
                >
                  <Star
                    className="w-4 h-4"
                    fill={exampleFavorites.includes(selectedExample.id) ? "#EC4899" : "none"}
                  />
                  {exampleFavorites.includes(selectedExample.id) ? "已收藏" : "收藏"}
                </NeonButton>
                <NeonButton variant="green" onClick={() => setSelectedExample(null)}>
                  我知道了
                </NeonButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
