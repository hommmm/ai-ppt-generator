# AI 课件生成器 - 下载和设置指南

## 📦 项目文件清单

### 核心配置文件
- ✅ `package.json` - 项目依赖和脚本
- ✅ `next.config.js` - Next.js 配置
- ✅ `tailwind.config.ts` - Tailwind CSS 配置
- ✅ `tsconfig.json` - TypeScript 配置
- ✅ `netlify.toml` - Netlify 部署配置
- ✅ `biome.json` - Biome 代码格式化配置
- ✅ `eslint.config.mjs` - ESLint 配置
- ✅ `.gitignore` - Git 忽略文件

### 源代码文件

#### 应用页面 (`src/app/`)
- ✅ `page.tsx` - 主页
- ✅ `layout.tsx` - 根布局
- ✅ `globals.css` - 全局样式
- ✅ `ClientBody.tsx` - 客户端主体组件
- ✅ `editor/page.tsx` - 新建编辑器页面
- ✅ `editor/[id]/page.tsx` - 已有演示文稿编辑器
- ✅ `create/page.tsx` - 创建页面
- ✅ `import/page.tsx` - 导入页面
- ✅ `api/presentations/save/route.ts` - 保存API路由

#### 组件库 (`src/components/`)
- ✅ `LanguageSelector.tsx` - 语言选择器
- ✅ `FileUpload.tsx` - 文件上传组件
- ✅ `ui/button.tsx` - 按钮组件
- ✅ `ui/card.tsx` - 卡片组件
- ✅ `ui/input.tsx` - 输入框组件
- ✅ `ui/avatar.tsx` - 头像组件
- ✅ `ui/badge.tsx` - 徽章组件
- ✅ `ui/scroll-area.tsx` - 滚动区域组件
- ✅ `ui/dialog.tsx` - 对话框组件
- ✅ `ui/textarea.tsx` - 文本域组件
- ✅ `ui/tabs.tsx` - 标签页组件

#### 工具库 (`src/lib/`)
- ✅ `utils.ts` - 工具函数
- ✅ `types.ts` - TypeScript 类型定义
- ✅ `data.ts` - 示例数据
- ✅ `i18n.ts` - 国际化翻译
- ✅ `language-context.tsx` - 语言上下文

#### 公共资源 (`public/`)
- ✅ `space-nebula.webp` - 星空背景图
- ✅ `images/presentation-default.svg` - 默认演示文稿图标
- ✅ `presentations/*.html` - AI生成的演示文稿HTML
- ✅ `presentations/*.json` - 演示文稿JSON数据
- ✅ `test-course.json` - 测试课程数据

## 🚀 下载方法

### 方法1：在 Same 平台下载
1. 在 Same 界面点击右上角的菜单
2. 选择 "Download Project" 或 "Export"
3. 下载完整的项目压缩包

### 方法2：使用 Git（如果已连接GitHub）
```bash
git clone <your-repository-url>
cd ai-ppt-generator
```

## 💻 本地安装和运行

### 1. 安装依赖

使用 **Bun**（推荐）:
```bash
cd ai-ppt-generator
bun install
```

或使用 **npm**:
```bash
cd ai-ppt-generator
npm install
```

或使用 **pnpm**:
```bash
cd ai-ppt-generator
pnpm install
```

### 2. 运行开发服务器

使用 **Bun**:
```bash
bun run dev
```

或使用 **npm**:
```bash
npm run dev
```

### 3. 访问应用
打开浏览器访问: `http://localhost:3000`

## 🔧 可用脚本

```json
{
  "dev": "next dev -H 0.0.0.0 --turbopack",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

- `dev` - 启动开发服务器
- `build` - 构建生产版本
- `start` - 启动生产服务器
- `lint` - 运行代码检查

## 📋 依赖项列表

### 生产依赖
```json
{
  "@radix-ui/react-avatar": "^1.1.11",
  "@radix-ui/react-dialog": "^1.1.15",
  "@radix-ui/react-scroll-area": "^1.2.10",
  "@radix-ui/react-slot": "^1.2.4",
  "@radix-ui/react-tabs": "^1.1.13",
  "class-variance-authority": "^0.7.1",
  "clsx": "^2.1.1",
  "lucide-react": "^0.475.0",
  "next": "15.3.2",
  "react": "18.3.1",
  "react-dom": "18.3.1",
  "same-runtime": "0.0.1",
  "tailwind-merge": "^3.3.1",
  "tailwindcss-animate": "^1.0.7"
}
```

### 开发依赖
```json
{
  "@biomejs/biome": "^1.9.4",
  "@eslint/eslintrc": "^3.3.1",
  "@types/node": "^20.17.50",
  "@types/react": "^18.3.22",
  "@types/react-dom": "^18.3.7",
  "eslint": "^9.27.0",
  "eslint-config-next": "^15.1.7",
  "postcss": "^8.5.3",
  "tailwindcss": "^3.4.17",
  "typescript": "^5.8.3"
}
```

## 🌐 部署到 Netlify

### 使用 Netlify CLI
```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 部署
netlify deploy --prod
```

### 使用 Git 部署
1. 将代码推送到 GitHub
2. 在 Netlify 连接您的仓库
3. 配置构建设置:
   - Build command: `bun install && bun run build`
   - Publish directory: `.next`

## ✅ 功能验证

运行后，您应该能够：
1. ✅ 查看主页的演示文稿列表
2. ✅ 搜索演示文稿
3. ✅ 创建新演示文稿
4. ✅ 上传文件
5. ✅ 编辑幻灯片内容
6. ✅ 保存演示文稿
7. ✅ 删除幻灯片
8. ✅ 切换语言（中英日）

## 🐛 常见问题

### 问题1: 端口被占用
```bash
# 更改端口
PORT=3001 bun run dev
```

### 问题2: 依赖安装失败
```bash
# 清除缓存重新安装
rm -rf node_modules
rm bun.lock
bun install
```

### 问题3: 构建错误
```bash
# 检查 Node.js 版本（需要 18+）
node --version

# 清除构建缓存
rm -rf .next
bun run build
```

## 📞 支持

如有问题，请：
1. 查看 `README.md` 文档
2. 查看 `VERIFICATION_GUIDE.md` 验证指南
3. 查看 `HOW_TO_TEST.md` 测试指南

## 📄 许可证

本项目使用 MIT 许可证。

---

**项目部署地址**: https://same-y0dplvxuj95-latest.netlify.app

**最后更新**: 2025-11-11
