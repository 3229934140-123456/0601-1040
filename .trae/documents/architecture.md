
## 1. 架构设计

```mermaid
graph TD
    A["前端应用 React 18"] --> B["状态管理层 Zustand"]
    A --> C["路由层 React Router"]
    A --> D["UI组件层"]
    D --> D1["通用组件库"]
    D --> D2["页面组件"]
    B --> E["数据持久化 LocalStorage"]
    A --> F["可视化层 Recharts"]
    A --> G["动画层 Framer Motion"]
```

## 2. 技术描述

- **前端**: React 18 + TypeScript + Vite 5
- **样式**: TailwindCSS 3 + 自定义霓虹主题
- **状态管理**: Zustand (轻量级状态管理)
- **路由**: React Router DOM v6
- **图表可视化**: Recharts
- **动画**: Framer Motion
- **图标**: Lucide React
- **数据持久化**: LocalStorage (本地存储玩家数据、练习记录)
- **音频处理**: Web Audio API (模拟录音波形可视化)
- **后端**: 无后端，纯前端实现，使用 mock 数据

## 3. 路由定义

| 路由 | 用途 |
|-------|------|
| `/` | 启动/引导页，首次进入跳转角色创建 |
| `/character` | 角色创建界面 |
| `/jobs` | 岗位选择界面 |
| `/interview/:jobId` | 模拟面试主界面 |
| `/followup` | 追问关卡界面 |
| `/review` | 复盘大厅界面 |
| `/warehouse` | 素材仓库界面 |
| `/achievements` | 成就中心界面 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    PLAYER ||--o{ SESSION : has
    PLAYER {
        string id PK
        string nickname
        string avatar
        string targetIndustry
        number experienceYears
        string difficulty
        number totalScore
        number completedRounds
        date createdAt
    }
    JOB ||--o{ QUESTION : contains
    JOB {
        string id PK
        string title
        string industry
        string description
        number difficulty
        string interviewerId
        boolean unlocked
    }
    INTERVIEWER {
        string id PK
        string name
        string personality
        string avatar
        string description
        boolean unlocked
    }
    QUESTION {
        string id PK
        string jobId FK
        string content
        string type
        array keywords
        number timeLimit
        string starTemplate
    }
    SESSION ||--o{ ANSWER : contains
    SESSION {
        string id PK
        string playerId FK
        string jobId FK
        date startTime
        date endTime
        number totalScore
    }
    ANSWER {
        string id PK
        string sessionId FK
        string questionId FK
        string content
        number duration
        array hitKeywords
        number logicScore
        number expressionScore
        number contentScore
        string aiFeedback
        boolean isFavorite
    }
    ACHIEVEMENT {
        string id PK
        string name
        string description
        string icon
        boolean unlocked
        date unlockedAt
    }
```

### 4.2 状态管理切片

```typescript
// Player Store - 玩家信息
interface PlayerState {
  player: Player | null;
  setPlayer: (player: Player) => void;
  updatePlayer: (patch: Partial<Player>) => void;
}

// Game Store - 游戏进行状态
interface GameState {
  currentJob: Job | null;
  currentQuestion: Question | null;
  currentAnswers: Answer[];
  isRecording: boolean;
  timeRemaining: number;
  setCurrentJob: (job: Job) => void;
  setCurrentQuestion: (q: Question | null) => void;
  addAnswer: (answer: Answer) => void;
  toggleRecording: () => void;
  setTimeRemaining: (t: number) => void;
}

// Achievement Store - 成就与收藏
interface AchievementState {
  achievements: Achievement[];
  favorites: Answer[];
  unlockAchievement: (id: string) => void;
  toggleFavorite: (answer: Answer) => void;
}
```

## 5. 组件拆分

### 通用组件 (src/components/)
- `ParticleBackground.tsx` - 粒子动画背景
- `NeonCard.tsx` - 霓虹发光卡片容器
- `NeonButton.tsx` - 霓虹风格按钮
- `CountdownRing.tsx` - 倒计时进度环
- `AudioWaveform.tsx` - 音频波形可视化
- `StarRating.tsx` - 星级评分组件
- `KeywordTags.tsx` - 关键词命中标签
- `ProgressBar.tsx` - 通用进度条
- `Modal.tsx` - 模态对话框

### 页面组件 (src/pages/)
- `Landing.tsx` - 启动页
- `CharacterCreate.tsx` - 角色创建页
- `JobSelect.tsx` - 岗位选择页
- `Interview.tsx` - 模拟面试页
- `FollowUp.tsx` - 追问关卡页
- `ReviewHall.tsx` - 复盘大厅页
- `Warehouse.tsx` - 素材仓库页
- `Achievements.tsx` - 成就中心页

### 自定义 Hooks (src/hooks/)
- `useCountdown.ts` - 倒计时逻辑
- `useAudioRecorder.ts` - 录音与波形
- `useLocalStorage.ts` - 本地持久化
- `useGameProgress.ts` - 游戏进度计算

## 6. 项目目录结构

```
src/
├── components/          # 通用可复用组件
├── pages/               # 页面级组件
├── hooks/               # 自定义 React Hooks
├── store/               # Zustand 状态管理
├── data/                # Mock 数据 (题库、岗位、面试官)
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
├── styles/              # 全局样式与动画
├── App.tsx              # 路由入口
├── main.tsx             # 应用入口
└── index.css            # Tailwind 入口
```
