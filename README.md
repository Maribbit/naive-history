# Event Panel

历史事件管理面板，支持多语言和模糊日期。

## 目录结构

```
src/
├── assets/         # 静态资源文件
├── data/           # 数据文件
│   └── historical-events.json  # 历史事件数据
├── router/         # 路由配置
├── types/          # 类型定义
│   ├── core.ts     # 核心类型定义
│   ├── runtime.ts  # 运行时类型
│   └── serialize.ts # 序列化类型
├── utils/          # 工具函数
│   ├── color.ts    # 颜色处理
│   ├── converter.ts # 数据转换
│   ├── data-loader.ts # 数据加载
│   └── localization.ts # 本地化处理
└── views/          # 页面组件
    └── ViewPanel.vue # 事件查看面板
```

## 开发规范

### 类型定义

- 核心类型定义在 `types/core.ts`
- 运行时类型和序列化类型分别定义在 `types/runtime.ts` 和 `types/serialize.ts`
- 使用 `LocalizedString` 类型处理多语言文本
- 使用 `FuzzyDate` 处理模糊日期

### 工具函数

- 颜色处理：使用 `utils/color.ts` 中的工具函数
- 本地化：使用 `utils/localization.ts` 中的工具函数
- 数据转换：使用 `utils/converter.ts` 中的工具函数
- 数据加载：使用 `utils/data-loader.ts` 中的工具函数

### 数据管理

- 历史事件数据存储在 `data/historical-events.json`
- 使用 `data-loader.ts` 加载和验证数据
- 数据转换使用 `converter.ts` 中的工具函数

### 多语言支持

- 使用 `LocalizedString` 类型定义多语言字段
- 使用 `getLocalizedText` 函数获取本地化文本
- 支持中文（zhCN）和英文（enUS）

### 日期处理

- 使用 `FuzzyDate` 处理模糊日期
- 日期显示保持原始精度
- 支持年、月、日、时、分、秒的灵活组合

## 开发环境

```sh
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```
