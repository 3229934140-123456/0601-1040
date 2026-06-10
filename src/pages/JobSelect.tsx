import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Search, Lock, Star, User, Briefcase, ChevronRight } from "lucide-react";
import NeonCard from "@/components/NeonCard";
import NeonButton from "@/components/NeonButton";
import { mockJobs, mockInterviewers, industries } from "@/data/mockData";
import { useGameStore } from "@/store";
import { getDifficultyLabel, getDifficultyColor } from "@/utils";

export default function JobSelect() {
  const navigate = useNavigate();
  const { setCurrentJob } = useGameStore();
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredJobs = mockJobs.filter((job) => {
    const matchIndustry = !selectedIndustry || job.industry === selectedIndustry;
    const matchSearch =
      !searchQuery ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchIndustry && matchSearch;
  });

  const handleSelectJob = (jobId: string) => {
    const job = mockJobs.find((j) => j.id === jobId);
    if (job && job.unlocked) {
      setCurrentJob(job);
      navigate(`/interview/${jobId}`);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl font-bold mb-3">
            <span className="animate-gradient-text">选择挑战关卡</span>
          </h1>
          <p className="text-slate-400">挑选目标岗位，迎战你的专属面试官</p>
        </motion.div>

        <div className="mb-8 space-y-4">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索岗位..."
              className="input-neon pl-12"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedIndustry(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedIndustry === null
                  ? "bg-neon-amber/20 text-neon-amber border border-neon-amber/50"
                  : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:border-slate-500"
              }`}
            >
              全部
            </motion.button>
            {industries.map((ind) => (
              <motion.button
                key={ind}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedIndustry(ind)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedIndustry === ind
                    ? "bg-neon-amber/20 text-neon-amber border border-neon-amber/50"
                    : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:border-slate-500"
                }`}
              >
                {ind}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-neon-purple" />
            面试官图鉴
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mockInterviewers.map((intv, i) => (
              <motion.div
                key={intv.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card rounded-xl p-4 transition-all ${
                  intv.unlocked
                    ? "neon-border-purple hover:shadow-neon-purple hover:-translate-y-1"
                    : "border border-slate-700/50 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-4xl">{intv.avatar}</div>
                  <div>
                    <p className="font-bold text-white">{intv.name}</p>
                    <p className={`text-xs ${intv.unlocked ? "text-neon-purple" : "text-slate-500"}`}>
                      {intv.personality}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{intv.description}</p>
                {!intv.unlocked && (
                  <div className="flex items-center gap-1 mt-2 text-slate-500 text-xs">
                    <Lock className="w-3 h-3" />
                    完成更多关卡解锁
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-neon-green" />
            岗位挑战
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredJobs.map((job, i) => {
              const interviewer = mockInterviewers.find((iv) => iv.id === job.interviewerId);
              return (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <NeonCard
                    color={job.unlocked ? "green" : "purple"}
                    className={`h-full cursor-pointer relative ${
                      !job.unlocked ? "opacity-60" : ""
                    }`}
                    hover={job.unlocked}
                    onClick={() => job.unlocked && handleSelectJob(job.id)}
                  >
                    {!job.unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl z-10">
                        <div className="text-center">
                          <Lock className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                          <p className="text-sm text-slate-400">完成前置关卡解锁</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">{job.title}</h3>
                        <span className="chip-green">{job.industry}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-sm font-bold ${getDifficultyColor(job.difficulty)}`}>
                          {getDifficultyLabel(job.difficulty)}
                        </span>
                        <div className="flex">
                          {Array.from({ length: job.difficulty }).map((_, si) => (
                            <Star key={si} className="w-3 h-3 text-neon-amber" fill="#F59E0B" />
                          ))}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-400 mb-4 line-clamp-2">{job.description}</p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{interviewer?.avatar}</span>
                        <span className="text-sm text-slate-300">{interviewer?.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span>{job.questionCount}道题</span>
                        <ChevronRight className="w-4 h-4 text-neon-green" />
                      </div>
                    </div>
                  </NeonCard>
                </motion.div>
              );
            })}
          </div>

          <div className="flex justify-center mt-10">
            <NeonButton variant="green" onClick={() => handleSelectJob("job-1")}>
              快速开始：前端开发工程师 →
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
}
