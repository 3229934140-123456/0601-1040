import { useState } from "react";
import { motion } from "framer-motion";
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
} from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import ProgressBar from "@/components/ProgressBar";
import KeywordTags from "@/components/KeywordTags";
import { mockQuestions } from "@/data/mockData";
import { useAchievementStore } from "@/store";

const questionCategories = [
  { id: "all", label: "全部", icon: Library },
  { id: "behavioral", label: "行为面试", icon: BookOpen },
  { id: "technical", label: "技术面试", icon: Folder },
  { id: "situational", label: "情景面试", icon: Clock },
  { id: "stress", label: "压力面试", icon: Star },
];

const weeklyTraining = [
  { day: "周一", done: true, count: 3, target: 3 },
  { day: "周二", done: true, count: 3, target: 3 },
  { day: "周三", done: true, count: 2, target: 3 },
  { day: "周四", done: false, count: 1, target: 3 },
  { day: "周五", done: false, count: 0, target: 3 },
  { day: "周六", done: false, count: 0, target: 5 },
  { day: "周日", done: false, count: 0, target: 5 },
];

const excellentExamples = [
  {
    id: "ex-1",
    title: "如何介绍自己最有成就感的项目",
    industry: "互联网",
    keywords: ["STAR法则", "数据量化", "个人贡献", "团队协作"],
    difficulty: 3,
  },
  {
    id: "ex-2",
    title: "回答'你最大的缺点是什么'的模板",
    industry: "通用",
    keywords: ["真诚", "改进措施", "成长心态", "具体案例"],
    difficulty: 2,
  },
  {
    id: "ex-3",
    title: "数据库索引优化的系统回答",
    industry: "技术",
    keywords: ["B+树原理", "最左前缀", "覆盖索引", "索引失效场景"],
    difficulty: 4,
  },
  {
    id: "ex-4",
    title: "如何应对'你还有什么问题要问吗'",
    industry: "通用",
    keywords: ["反向提问", "岗位了解", "团队文化", "职业发展"],
    difficulty: 2,
  },
];

export default function Warehouse() {
  const [activeTab, setActiveTab] = useState<"questions" | "examples" | "favorites" | "training">("questions");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { favorites } = useAchievementStore();

  const filteredQuestions = mockQuestions.filter((q) => {
    const matchCategory = selectedCategory === "all" || q.type === selectedCategory;
    const matchSearch = !searchQuery || q.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const tabs = [
    { id: "questions", label: "问题题库", icon: Library },
    { id: "examples", label: "优秀示例", icon: Star },
    { id: "favorites", label: "我的收藏", icon: Bookmark },
    { id: "training", label: "每日训练", icon: Calendar },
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

        <div className="flex justify-center gap-2 mb-8">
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
              </motion.button>
            );
          })}
        </div>

        {activeTab === "questions" && (
          <>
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
                      <NeonButton size="sm" variant="green">
                        <Play className="w-3 h-3" />
                        练习
                      </NeonButton>
                    </div>
                  </NeonCard>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {activeTab === "examples" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {excellentExamples.map((ex, i) => (
              <motion.div
                key={ex.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <NeonCard color="amber" className="h-full">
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
                  <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                    <button className="text-sm text-neon-amber hover:text-neon-green transition-colors flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      查看详情
                    </button>
                    <button className="text-sm text-neon-pink hover:text-neon-purple transition-colors flex items-center gap-1">
                      <Bookmark className="w-4 h-4" />
                      收藏
                    </button>
                  </div>
                </NeonCard>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === "favorites" && (
          <div>
            {favorites.length > 0 ? (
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
                            {(fav.logicScore + fav.expressionScore + fav.contentScore) / 3}分
                          </span>
                        </div>
                      </div>
                      <p className="text-white font-medium mb-3 line-clamp-2">{fav.questionContent}</p>
                      <p className="text-sm text-slate-400 line-clamp-3 mb-4">{fav.content}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                        <span className="text-xs text-slate-500">
                          {new Date(fav.createdAt).toLocaleDateString()}
                        </span>
                        <NeonButton size="sm" variant="purple">
                          再练一次
                        </NeonButton>
                      </div>
                    </NeonCard>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Bookmark className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg mb-2">还没有收藏的内容</p>
                <p className="text-slate-500 text-sm">在复盘时点击星标即可收藏优秀作答</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "training" && (
          <div className="max-w-4xl mx-auto">
            <NeonCard color="cyan" className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-neon-cyan" />
                    本周训练计划
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">坚持每日练习，面试能力稳步提升</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400">本周完成度</p>
                  <p className="text-3xl font-bold text-neon-green">
                    {Math.round(
                      (weeklyTraining.filter((d) => d.done).length / weeklyTraining.length) * 100
                    )}
                    %
                  </p>
                </div>
              </div>

              <ProgressBar
                value={weeklyTraining.filter((d) => d.done).length}
                max={weeklyTraining.length}
                color="green"
                showPercent
                height="h-3"
              />

              <div className="grid grid-cols-7 gap-3 mt-8">
                {weeklyTraining.map((day, i) => (
                  <motion.div
                    key={day.day}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`p-4 rounded-xl text-center transition-all ${
                      day.done
                        ? "bg-neon-green/10 border-2 border-neon-green"
                        : "bg-slate-800/50 border-2 border-slate-700"
                    }`}
                  >
                    <p className="text-sm font-bold text-white mb-2">{day.day}</p>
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
                      {day.done ? "已完成" : day.count > 0 ? "进行中" : "未开始"}
                    </p>
                  </motion.div>
                ))}
              </div>
            </NeonCard>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { title: "行为面试专项", desc: "10道经典行为面试题", count: 10, color: "amber" as const },
                { title: "自我介绍模板", desc: "3分钟完美自我介绍", count: 5, color: "green" as const },
                { title: "压力面试挑战", desc: "极限压力测试训练", count: 8, color: "pink" as const },
              ].map((plan, i) => (
                <motion.div
                  key={plan.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <NeonCard color={plan.color}>
                    <h3 className="text-lg font-bold text-white mb-2">{plan.title}</h3>
                    <p className="text-sm text-slate-400 mb-4">{plan.desc}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">{plan.count} 道题目</span>
                      <NeonButton size="sm" variant={plan.color}>
                        开始训练
                      </NeonButton>
                    </div>
                  </NeonCard>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
