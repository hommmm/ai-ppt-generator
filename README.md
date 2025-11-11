# AI PPT Generator - AI自动生成PPT网站

一个现代化的在线PPT生成和编辑平台，灵感来自 Gamma.app。

## 功能特性

### 主页
- ✅ 侧边栏导航，包含工作区选择器和菜单
- ✅ PPT卡片网格展示，支持响应式布局
- ✅ 筛选和排序功能（全部、最近查看、由您创建、收藏夹）
- ✅ 搜索功能

### PPT编辑器
- ✅ 左侧幻灯片缩略图列表，支持快速切换
- ✅ 中间主编辑区域，实时预览幻灯片
- ✅ 星空背景效果，营造专业氛围
- ✅ 右侧工具栏（搜索、文字、调色板）
- ✅ 顶部操作栏（主题、分享、AI Agent、演示）

### 新建页面
- ✅ 三种创建模式：粘贴文本、生成、使用AI导入
- ✅ 粘贴文本模式：支持输入文本内容，选择输出类型
- ✅ 生成模式：AI自动生成，提供示例提示
- ✅ 使用AI导入模式：支持上传文件、从Drive导入、从URL导入
- ✅ 最近的提示列表
- ✅ 模式之间的平滑切换

### 幻灯片样式
- 标题幻灯片：大标题 + 副标题
- 内容幻灯片：多栏布局，支持编号列表

## 技术栈

- **框架**: Next.js 15 (App Router)
- **UI库**: shadcn/ui + Radix UI
- **样式**: Tailwind CSS
- **设计风格**: fab.com 深色主题
- **颜色方案**: 黑色背景 + 白色文字 + 青色强调色
- **图标**: Lucide React
- **包管理器**: Bun

## 项目结构

```
ai-ppt-generator/
├── src/
│   ├── app/
│   │   ├── page.tsx           # 主页
│   │   ├── editor/[id]/
│   │   │   └── page.tsx       # PPT编辑器
│   │   ├── globals.css        # 全局样式
│   │   └── layout.tsx         # 根布局
│   ├── components/
│   │   └── ui/                # shadcn UI组件
│   └── lib/
│       ├── data.ts            # 示例PPT数据
│       ├── types.ts           # TypeScript类型定义
│       └── utils.ts           # 工具函数
└── public/                    # 静态资源
```

## 开始使用

1. **安装依赖**
   ```bash
   cd ai-ppt-generator
   bun install
   ```

2. **启动开发服务器**
   ```bash
   bun run dev
   ```

3. **访问应用**
   - 主页: http://localhost:3000
   - 新建页面: http://localhost:3000/create
   - 编辑器: http://localhost:3000/editor/1

## 使用流程

1. **从主页开始**
   - 浏览现有的PPT演示文稿
   - 点击任意卡片打开编辑器查看详情

2. **创建新的PPT**
   - 点击顶部"新建"按钮
   - 选择创建方式：
     - **粘贴文本**：输入您的笔记、大纲或文本内容
     - **生成**：描述您想创建的内容，AI自动生成
     - **使用AI导入**：上传文件或从URL导入

3. **编辑PPT**
   - 左侧：浏览和切换幻灯片
   - 中间：编辑当前幻灯片
   - 右侧：工具和选项

## 数据结构

### Presentation（演示文稿）
```typescript
{
  id: string;
  title: string;
  thumbnail: string;
  author: string;
  updatedAt: string;
  slides: Slide[];
}
```

### Slide（幻灯片）
```typescript
{
  id: string;
  content: {
    title?: string;
    subtitle?: string;
    sections?: {
      title: string;
      description: string;
    }[];
  };
}
```

## 下一步功能建议

1. **编辑功能**
   - 实现幻灯片内容的实时编辑
   - 添加文本格式化工具
   - 支持图片上传和插入

2. **AI功能**
   - 集成AI自动生成PPT内容
   - 智能主题建议
   - 自动排版优化

3. **导出功能**
   - 导出为PDF
   - 导出为图片
   - 导出为PPTX

4. **协作功能**
   - 多人实时协作
   - 评论和反馈
   - 版本历史

5. **模板系统**
   - 预设主题模板
   - 自定义主题
   - 模板市场

## 许可证

MIT
