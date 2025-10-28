# 智者回复助手 (Wise Reply)

三位风格迥异的“智者”——苏格拉底、本杰明·富兰克林、卡尔·罗杰斯——帮你快速拆解那些让人烦躁的“简单问题”。直接把你的困惑写给他们，就能同时获得三份可直接复制的话术与背后的思路解析。

## 技术栈

- [Next.js 15](https://nextjs.org/) App Router
- Tailwind CSS v4 + 自定义暖色系皮肤
- shadcn/ui 风格组件（Button、Card、Badge、Inputs）
- [AI SDK](https://ai-sdk.dev/) + `@ai-sdk/anthropic` provider，结构化调用大模型
- TypeScript、ESLint

## 环境变量

在根目录创建 `.env.local` 并配置：

```bash
# 必填：大模型 API Key
AI_API_KEY="替换为你的 key"

# 必填：与模型兼容的 API 基础地址，例如 GLM 4.6
AI_API_BASE_URL="https://open.bigmodel.cn/api/paas/v4"

# 选填：模型名称（默认为 GLM-4.6）
AI_MODEL_NAME="GLM-4.6"
```

如果你沿用示例中的 Key，请务必替换成自己的安全凭证。

## 本地开发

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可体验。顶部输入框写下问题、点击“发送给智者”即可看到卡片式回复。高级设置默认收起，需要更换阵容时再展开挑选最多 3 位智者。

运行 ESLint：

```bash
npm run lint
```

## API 说明

- `GET /api/mentors`：返回当前可用智者及默认阵容。
- `POST /api/generate-responses`：并发调用模型，按约定的 JSON Schema 返回结构化话术与思路。

## 目录速览

- `app/page.tsx`：核心页面逻辑（单输入框、折叠的智者选择、横向结果卡片）。
- `app/api/mentors`：智者列表与默认配置。
- `app/api/generate-responses`：调用 AI SDK 并生成结构化结果。
- `lib/prompts/*`：三位智者的系统提示词。
- `components/ui/*`：复用的 UI 组件。

## Todo / 迭代方向

- 引入更多智者并开放自定义阵容。
- 增加历史记录持久化与收藏功能。
- 支持根据问题自动推荐最合适的智者。
