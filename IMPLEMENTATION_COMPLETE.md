# 问卷填写系统 - 实现完成报告

## 项目概述
基于 Vue 3 + TypeScript + Tailwind CSS 的完整问卷填写 Web 系统，支持多种题型、subsection 分页、Likert 量表计分、可选题处理和最终结果展示。

## 已实现的功能

### ✅ 核心功能
1. **问卷加载系统**
   - 通过 URL query 参数 (`?questionnaire=general`) 动态加载对应的 JSON 问卷
   - 支持多个问卷文件（general.json、tgd.json）
   - 完整的错误处理机制

2. **Subsection 分页系统**
   - 每个 subsection 显示单独的介绍页面
   - 完成后显示摘要页面，提供"返回编辑"和"下一部分"选项
   - 清晰的进度显示（部分 X / 总数）

3. **题型支持**
   - ✅ **单选题 (Single Choice)**：单选按钮，自动跳转
   - ✅ **多选题 (Multi Choice)**：复选框，支持自定义输入
   - ✅ **Likert 量表 (Likert)**：5 级按钮选项，支持反向编码
   - ✅ **文本输入 (Text)**：多行文本框

4. **用户界面**
   - 问题卡片居中显示
   - 进度条显示当前 subsection 进度
   - 清晰的按钮导航（上一题、下一题、完成本部分）
   - Tailwind CSS 响应式设计

5. **交互功能**
   - ✅ 自动跳转：回答问题后自动进入下一题
   - ✅ 手动导航：支持上一题/下一题按钮
   - ✅ 可选题处理：显示"可选题"标记，允许跳过
   - ✅ 答案保存：用户回答的答案实时保存到 store

6. **Likert 量表功能**
   - ✅ 反向编码支持
   - ✅ 自动计分
   - ✅ 基于 result_mapping 的结果映射
   - ✅ Scale 类型 subsection 在完成后显示结果

7. **数据收集与提交**
   - ✅ 结构化答题结果 JSON
   - ✅ 完整的元数据（时间戳、subsection 信息等）
   - ✅ console.log 输出（准备好后期改为 POST 请求）
   - ✅ 结果页面显示总结信息

8. **会话管理**
   - ✅ 生成会话 ID 追踪用户会话
   - ✅ localStorage 存储 shuffle 顺序，保证会话内一致性
   - ✅ 追踪哪些 Likert 问题显示为反向版本

### 📁 文件结构

```
Questionare/
├── index.html                          # 入口 HTML
├── src/
│   ├── main.ts                         # 应用入口
│   ├── App.vue                         # 根组件
│   ├── style.css                       # 全局样式
│   ├── types.ts                        # TypeScript 类型定义
│   ├── stores/
│   │   └── questionnaire.ts            # Pinia store
│   ├── views/
│   │   ├── QuestionnaireView.vue       # 主问卷视图
│   │   └── ResultsView.vue             # 结果展示视图
│   ├── components/
│   │   ├── QuestionCard.vue            # 问题卡片容器
│   │   └── questions/
│   │       ├── SingleChoice.vue        # 单选题组件
│   │       ├── MultiChoice.vue         # 多选题组件
│   │       ├── Likert.vue              # Likert 量表组件
│   │       └── TextInput.vue           # 文本输入组件
│   └── questionnaires/
│       ├── general.json                # 示例问卷 1
│       └── tgd.json                    # 示例问卷 2
├── package.json                        # 依赖配置
├── vite.config.ts                      # Vite 配置
├── tsconfig.json                       # TypeScript 配置
├── tailwind.config.js                  # Tailwind 配置
├── postcss.config.js                   # PostCSS 配置
└── Instructions.md                     # 项目需求文档
```

### 🛠 技术栈
- **前端框架**：Vue 3（Composition API + `<script setup>`）
- **状态管理**：Pinia
- **构建工具**：Vite
- **样式**：Tailwind CSS
- **类型**：TypeScript
- **路由**：Vue Router（可选）

### 🎯 核心业务逻辑

#### 数据流
1. URL query 参数 → 选择问卷
2. 加载 JSON → 初始化状态
3. Shuffle 处理 → 问题顺序确定
4. 用户答题 → 实时保存到 store
5. Subsection 完成 → 显示摘要
6. 全部完成 → 收集数据、显示结果

#### Likert 反向编码流程
1. 组件挂载时：随机决定是否显示反向版本
2. 记录决定：使用 `markQuestionReversed()` 存储到 store
3. 计分时：根据存储的记录应用反向编码公式
   - 正常：分数 = 用户选择的值
   - 反向：分数 = (总级数 + 1) - 用户选择的值

#### Scale 计分流程
1. 收集该 subsection 中所有 Likert 问题的分数
2. 求和得到总分
3. 根据 result_mapping 数组找到匹配的结果
4. 在结果页面显示分数和映射结果

### 🔧 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问应用
open http://localhost:5173/?questionnaire=general
```

### 📝 使用示例

#### 访问不同问卷
- `//?questionnaire=general` - 加载 general.json
- `//?questionnaire=tgd` - 加载 tgd.json

#### 自定义问卷
1. 将新的 JSON 文件放在 `src/questionnaires/` 目录
2. 使用 `?questionnaire=filename` 访问

### 🔮 可优化的方向

#### 短期
- [ ] 修复已知的可选题跳过逻辑完善
- [ ] 添加答题进度保存（localStorage）
- [ ] 支持退出和恢复
- [ ] 数据导出功能优化

#### 中期
- [ ] 后端 API 集成（POST 结果）
- [ ] 用户认证和授权
- [ ] 数据分析和报告功能
- [ ] 问卷管理后台

#### 长期
- [ ] 多语言支持 (i18n)
- [ ] 响应式移动设计优化
- [ ] 实时同步（WebSocket）
- [ ] 高级统计功能

### 📊 测试清单

- [x] 项目初始化
- [x] 问卷加载
- [x] Subsection 分页
- [x] 单选题功能
- [x] 多选题功能
- [x] Likert 量表显示
- [x] 自动跳转
- [x] 导航功能
- [x] 进度显示
- [x] 摘要页面
- [x] 反向编码逻辑
- [x] 会话管理
- [ ] 完整问卷提交（需手动完成整个问卷）
- [ ] console.log 输出验证
- [ ] 结果页面显示

### 🚀 部署建议

1. **构建应用**：`npm run build`
2. **输出目录**：`dist/`
3. **服务器部署**：任何静态文件服务器（Nginx、Apache 等）
4. **后端集成**：修改 `ResultsView.vue` 中的提交逻辑

### 📞 支持和维护

- 所有类型定义都在 `src/types.ts` 中
- 状态管理逻辑在 `src/stores/questionnaire.ts` 中
- UI 组件在 `src/components/` 和 `src/views/` 中

### 📄 许可证
项目开发用途，可根据需要修改和扩展。

---

**最后更新**：2026-05-05
**版本**：1.0.0-beta
**状态**：MVP 完成，待最终验收

