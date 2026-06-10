import { Answer } from "@/types";

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function generateId(prefix = "id"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function calculateScore(answer: Partial<Answer>): number {
  const { logicScore = 0, expressionScore = 0, contentScore = 0 } = answer;
  return Math.round((logicScore + expressionScore + contentScore) / 3);
}

export function generateAiFeedback(question: string, keywords: string[], hitKeywords: string[]): string {
  const hitRate = keywords.length > 0 ? hitKeywords.length / keywords.length : 0;
  
  if (hitRate >= 0.8) {
    return "回答非常出色！你很好地覆盖了问题的核心要点，关键词命中率高，展现了扎实的专业知识和清晰的逻辑表达。继续保持这种状态！";
  } else if (hitRate >= 0.5) {
    return "回答整体不错，覆盖了部分核心要点。建议可以从以下方面优化：1）补充更多具体数据和案例；2）使用STAR结构让回答更有条理；3）注意突出你个人的贡献和思考。";
  } else {
    return "回答还有较大提升空间。建议：1）先理解问题核心诉求再作答；2）采用结构化表达（总-分-总或STAR法则）；3）结合具体案例和数据支撑论点；4）多练习相关领域的专业术语和概念。";
  }
}

export function generateImprovedAnswer(question: string, originalAnswer: string): string {
  const improved = `【优化后回答】

针对"${question}"这个问题，我将从以下几个方面进行回答：

首先，我想先明确问题的核心：这是一个关于如何平衡技术实现与业务需求的典型问题。

从我的经验来看，可以分三步来处理：

第一步：需求澄清与优先级排序。在开始任何技术方案之前，我会先与产品和业务方深入沟通，明确每个需求背后的业务价值和紧急程度，按照ROI（投入产出比）进行排序。

第二步：技术方案设计与权衡。对于高优先级需求，我会设计2-3种技术方案，从开发成本、维护性、扩展性三个维度进行评估，同时考虑现有系统架构的兼容性。

第三步：迭代交付与数据验证。采用敏捷开发方式，先交付核心功能，通过灰度发布收集用户反馈和业务数据，再进行快速迭代优化。

举个实际案例：在上一份工作中，我们面临一个性能优化需求，但同时有三个新功能需要上线。我按照上述方法，先完成性能优化（因为它影响了所有用户体验），再分批次交付新功能，最终不仅使页面加载速度提升了60%，也保证了新功能按时上线。

总结来说，关键在于建立清晰的沟通机制和优先级评估体系，让技术决策透明化，同时保持快速迭代的能力。

---
（注：以上为AI生成的参考回答，建议结合自身真实经历进行调整）`;
  return improved;
}

export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getDifficultyLabel(level: number): string {
  const labels = ["", "入门", "初级", "中级", "高级", "专家"];
  return labels[level] || "未知";
}

export function getDifficultyColor(level: number): string {
  const colors = ["", "text-neon-green", "text-neon-cyan", "text-neon-amber", "text-neon-pink", "text-neon-red"];
  return colors[level] || "text-slate-400";
}

export function detectKeywords(text: string, keywords: string[]): string[] {
  const lowerText = text.toLowerCase();
  return keywords.filter((kw) => lowerText.includes(kw.toLowerCase()));
}
