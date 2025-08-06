# 时间线游戏框架文档

## 概述

这个时间线游戏框架基于游戏开发的最佳实践设计，采用了模块化架构，将游戏逻辑、状态管理和UI层分离，确保代码的可维护性和可扩展性。

## 架构设计

### 核心架构层次

1. **数据层（Types）** - `src/types/game.ts`
   - 定义游戏相关的所有类型接口
   - GameState, GameConfig, GameRound, GameEvent等核心数据结构

2. **状态管理层（Store）** - `src/stores/gameStore.ts`
   - 使用Pinia进行状态管理
   - 管理游戏状态、轮次数据、配置信息
   - 提供游戏流程控制的响应式接口

3. **逻辑层（Engine）** - `src/utils/game-engine.ts`
   - 纯函数实现的游戏核心算法
   - 事件选择、答案验证、权重更新等核心逻辑
   - 独立可测试，不依赖Vue组件

4. **UI层（Components）** - `src/components/game/`
   - GameModal: 主游戏模态框容器
   - GameSettings: 游戏配置界面
   - GamePlaying: 游戏进行界面
   - GameReview: 答案回顾界面
   - GameFinished: 游戏结束界面
   - GameEventCard: 事件卡片组件

### 游戏状态流程

```
IDLE (空闲)
  ↓ 点击游戏按钮
SETTINGS (配置)
  ↓ 配置完成，开始游戏
PLAYING (游戏中)
  ↓ 提交答案
REVIEW (回顾)
  ↓ 继续下一轮 或 游戏结束
FINISHED (结束)
```

## 核心功能

### 1. 智能事件选择算法

- **初始权重**: 所有事件选中概率相同
- **自适应调整**: 
  - 答错的事件权重 ×1.5（提高被选中概率）
  - 答对的事件权重 ×0.7（降低被选中概率）
- **权重范围**: 限制在0.1到3.0之间避免极端值

### 2. 拖拽交互系统

- 时间标签可拖拽到事件卡片
- 支持重新分配和取消分配
- 实时视觉反馈

### 3. 游戏配置验证

- 每轮事件数量：3-7个（不超过总事件数）
- 游戏轮数：5-20轮
- 实时表单验证和错误提示

### 4. 国际化支持

- 中英文双语支持
- 完整的游戏界面翻译
- 动态语言切换

## 使用方法

### 1. 基本使用

在EventList组件中已经集成了游戏功能：

```vue
<template>
  <!-- 游戏按钮 -->
  <n-button text size="large" @click="openGameModal">
    <n-icon><videogame-asset-outlined /></n-icon>
  </n-button>
  
  <!-- 游戏模态框 -->
  <game-modal ref="gameModalRef" />
</template>

<script setup lang="ts">
import GameModal from '@/components/game/GameModal.vue'

const gameModalRef = ref<InstanceType<typeof GameModal>>()

const openGameModal = () => {
  gameModalRef.value?.open()
}
</script>
```

### 2. 扩展游戏功能

#### 添加新的游戏模式

1. 在`GameState`枚举中添加新状态
2. 创建对应的UI组件
3. 在`GameModal`中添加状态处理
4. 在`gameStore`中添加相关逻辑

#### 自定义评分算法

修改`GameEngine.evaluateAnswers`方法：

```typescript
static evaluateAnswers(gameEvents: GameEvent[]) {
  // 自定义评分逻辑
  // 例如：根据时间误差给出部分分数
  let correctCount = 0
  const results = gameEvents.map(gameEvent => {
    const correctDate = fuzzyDateOptionsToDate(gameEvent.event.date)
    const userDate = gameEvent.userAssignedDate
    
    let isCorrect = false
    let partialScore = 0
    
    if (userDate) {
      const daysDiff = Math.abs(correctDate.getTime() - userDate.getTime()) / (1000 * 60 * 60 * 24)
      
      if (daysDiff <= 1) {
        isCorrect = true
        partialScore = 1.0
      } else if (daysDiff <= 30) {
        partialScore = 0.8
      } else if (daysDiff <= 365) {
        partialScore = 0.5
      }
      
      correctCount += partialScore
    }
    
    return {
      eventId: gameEvent.id,
      isCorrect,
      correctDate,
      userDate,
      score: partialScore
    }
  })
  
  return {
    correctCount,
    score: gameEvents.length > 0 ? correctCount / gameEvents.length : 0,
    results
  }
}
```

## 技术特点

### 1. 响应式设计
- 使用Vue 3 Composition API
- Pinia状态管理实现响应式数据流
- 计算属性确保UI实时更新

### 2. 类型安全
- 完整的TypeScript类型定义
- 严格的类型检查确保代码质量

### 3. 模块化架构
- 关注点分离，各层职责明确
- 组件可复用，逻辑可测试
- 易于维护和扩展

### 4. 性能优化
- 懒加载组件减少初始bundle大小
- 事件权重缓存避免重复计算
- 虚拟滚动支持大量事件展示

## 调试和测试

### 1. 开发工具
- Vue DevTools查看组件状态
- Pinia DevTools监控store变化
- 浏览器控制台输出调试信息

### 2. 测试建议
```javascript
// 测试游戏引擎逻辑
import { GameEngine } from '@/utils/game-engine'

describe('GameEngine', () => {
  it('should validate game config correctly', () => {
    const result = GameEngine.validateGameConfig(5, 10, 100)
    expect(result.valid).toBe(true)
  })
})
```

## 扩展建议

1. **多人游戏模式**: 添加WebSocket支持实现多人对战
2. **成就系统**: 根据游戏表现解锁成就徽章
3. **难度系统**: 根据玩家水平动态调整游戏难度
4. **数据分析**: 收集游戏数据分析玩家行为模式
5. **主题定制**: 允许玩家自定义游戏界面主题

## 注意事项

1. 确保在使用游戏功能前已加载历史事件数据
2. 游戏模态框使用fixed定位，注意z-index层级
3. 拖拽功能需要现代浏览器支持
4. 建议在移动端提供触摸友好的交互方式

这个游戏框架为历史时间线应用提供了一个完整、可扩展的游戏系统，遵循了游戏开发的最佳实践，同时保持了与现有项目架构的良好集成。
