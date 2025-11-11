'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { presentations } from '@/lib/data';
import { translations } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { LanguageSelector } from '@/components/LanguageSelector';
import { FileUpload } from '@/components/FileUpload';
import {
  Home,
  FileText,
  Globe,
  File,
  Sparkles,
  ChevronLeft,
  Upload,
  FolderOpen,
  Plus,
  Minus,
  Shuffle,
  FileImage,
  Users,
  Rocket,
  Lightbulb,
  MessageSquare,
  DollarSign,
} from 'lucide-react';

export default function CreatePage() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [selectedMode, setSelectedMode] = useState<'paste' | 'generate' | 'import'>('import');
  const [selectedType, setSelectedType] = useState<'presentation' | 'document' | 'webpage' | 'social'>('presentation');
  const [textContent, setTextContent] = useState('');
  const [generatePrompt, setGeneratePrompt] = useState('');
  const [slideCount, setSlideCount] = useState(10);

  const renderPasteMode = () => (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-4 text-[#CFFAFE]">
        <FileText className="inline-block mr-3 h-10 w-10 text-cyan-500" />
        {t.pasteText}
      </h1>
      <p className="text-center text-[#CFFAFE]/70 mb-8">{t.whatToCreate}</p>

      {/* 类型选择 */}
      <div className="flex gap-3 justify-center mb-8">
        {[
          { type: 'presentation', label: t.presentation, icon: FileText },
          { type: 'video', label: t.courseVideo, icon: FileImage },
        ].map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => setSelectedType(type as typeof selectedType)}
            className={`flex flex-col items-center gap-2 px-6 py-4 rounded-lg border-2 transition-all ${
              selectedType === type
                ? 'border-cyan-500 bg-cyan-500/10'
                : 'border-cyan-500/30 bg-[#0d1b2a]/60 hover:border-cyan-500/50'
            }`}
          >
            <Icon className={`h-6 w-6 ${selectedType === type ? 'text-cyan-400' : 'text-[#CFFAFE]/60'}`} />
            <span className={`font-semibold ${selectedType === type ? 'text-[#CFFAFE]' : 'text-[#CFFAFE]/60'}`}>{label}</span>
          </button>
        ))}
      </div>

      {/* 输入区域 */}
      <div className="bg-[#0d1b2a]/60 backdrop-blur-sm rounded-xl border border-cyan-500/30 p-6 mb-6">
        <div className="mb-4">
          <p className="text-sm text-[#CFFAFE]/60 mb-4">{t.pasteContent}</p>
        </div>
        <Textarea
          placeholder={t.pasteContentPlaceholder}
          className="min-h-[300px] text-base bg-[#0a1628]/40 border-cyan-500/30 text-[#CFFAFE] placeholder:text-zinc-500"
          value={textContent}
          onChange={(e) => setTextContent(e.target.value)}
        />
      </div>

      {/* 操作按钮 */}
      <div className="flex flex-col items-center gap-4">
        <Button
          className="w-full max-w-md h-12 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg"
          onClick={() => router.push('/editor/1')}
        >
          {t.continueToEditor}
        </Button>
        <p className="text-sm text-[#CFFAFE]/60">
          {t.canAlsoImport}<button className="text-cyan-500 hover:text-cyan-400 hover:underline">{t.importDocument}</button>
        </p>
      </div>
    </div>
  );

  const renderGenerateMode = () => (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-4 text-[#CFFAFE]">
        <Sparkles className="inline-block mr-3 h-10 w-10 text-cyan-500" />
        {t.generate}
      </h1>
      <p className="text-center text-[#CFFAFE]/70 mb-8">{t.whatToCreateToday}</p>

      {/* 类型选择 */}
      <div className="flex gap-3 justify-center mb-8">
        {[
          { type: 'presentation', label: t.presentation, icon: FileText },
          { type: 'video', label: t.courseVideo, icon: FileImage },
        ].map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => setSelectedType(type as typeof selectedType)}
            className={`flex flex-col items-center gap-2 px-6 py-4 rounded-lg border-2 transition-all ${
              selectedType === type
                ? 'border-cyan-500 bg-cyan-500/10'
                : 'border-cyan-500/30 bg-[#0d1b2a]/60 hover:border-cyan-500/50'
            }`}
          >
            <Icon className={`h-6 w-6 ${selectedType === type ? 'text-cyan-400' : 'text-[#CFFAFE]/60'}`} />
            <span className={`font-semibold ${selectedType === type ? 'text-[#CFFAFE]' : 'text-[#CFFAFE]/60'}`}>{label}</span>
          </button>
        ))}
      </div>

      {/* 输入框和选项 */}
      <div className="bg-[#0d1b2a]/60 backdrop-blur-sm rounded-xl border border-cyan-500/30 p-4 mb-6 flex items-center gap-3">
        <button className="p-2 hover:bg-cyan-500/10 rounded text-[#CFFAFE]/70 hover:text-[#CFFAFE]">
          <Minus className="h-4 w-4" />
        </button>
        <span className="font-semibold text-[#CFFAFE]">{slideCount} {t.slidesText}</span>
        <button className="p-2 hover:bg-cyan-500/10 rounded text-[#CFFAFE]/70 hover:text-[#CFFAFE]">
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="bg-[#0d1b2a]/60 backdrop-blur-sm rounded-xl border border-cyan-500/30 p-6 mb-6">
        <Input
          placeholder={t.describeContent}
          className="text-lg h-12 bg-[#0a1628]/40 border-cyan-500/30 text-[#CFFAFE] placeholder:text-zinc-500"
          value={generatePrompt}
          onChange={(e) => setGeneratePrompt(e.target.value)}
        />
      </div>

      {/* 示例提示 */}
      <div className="mb-8">
        <p className="text-center text-[#CFFAFE]/70 mb-4">{t.examplePrompts}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { icon: Rocket, title: '量子计算课程材料' },
            { icon: FileImage, title: '课堂复习讲材料' },
            { icon: Users, title: '适传宇人口课程' },
            { icon: Lightbulb, title: '为前台花设计开发规规概念' },
            { icon: MessageSquare, title: '为留后花设计开关提技规模' },
            { icon: DollarSign, title: '一款 Q2D 软件公司的销售推荐' },
          ].map(({ icon: Icon, title }, index) => (
            <Card key={index} className="cursor-pointer bg-[#0d1b2a]/60 backdrop-blur-sm border-cyan-500/30 hover:border-cyan-500/50 transition-all hover:shadow-lg hover:shadow-cyan-500/20">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Icon className="h-5 w-5 text-cyan-500 mt-1" />
                  <div>
                    <h3 className="font-semibold text-[#CFFAFE] text-sm">{title}</h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center mt-6">
          <Button variant="ghost" className="text-cyan-500 hover:text-cyan-400 hover:bg-cyan-500/10">
            <Shuffle className="h-4 w-4 mr-2" />
            {t.shufflePrompts}
          </Button>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex justify-center">
        <Button
          className="w-full max-w-md h-12 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg"
          onClick={() => router.push('/editor/1')}
        >
          {t.generate}
        </Button>
      </div>
    </div>
  );

  const renderImportMode = () => (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-4 text-[#CFFAFE]">
        <Sparkles className="inline-block mr-3 h-10 w-10 text-purple-500" />
        {t.importFile}
      </h1>
      <p className="text-center text-[#CFFAFE]/70 mb-8">{t.selectFile}</p>

      {/* 文件上传组件 */}
      <div className="mb-8">
        <FileUpload />
      </div>

      <p className="text-center text-sm text-[#CFFAFE]/60 mb-8">
        {t.unsupportedFile}<button onClick={() => setSelectedMode('paste')} className="text-cyan-500 hover:text-cyan-400 hover:underline">{t.pasteText}</button>
      </p>

      {/* 最近的提示 */}
      <div>
        <h2 className="text-xl font-bold text-center mb-6 text-[#CFFAFE]">{t.recentPrompts}</h2>
        <div className="space-y-3">
          {presentations.slice(0, 5).map((ppt) => (
            <Card
              key={ppt.id}
              className="cursor-pointer bg-[#0d1b2a]/60 backdrop-blur-sm border-cyan-500/30 hover:border-cyan-500/50 transition-all hover:shadow-lg hover:shadow-cyan-500/20"
              onClick={() => router.push(`/editor/${ppt.id}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{ppt.title}</h3>
                    <p className="text-sm text-zinc-500">{ppt.updatedAt}</p>
                  </div>
                  <ChevronLeft className="h-5 w-5 text-zinc-400 rotate-180" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center mt-6">
          <Button variant="ghost" className="text-cyan-500 hover:text-cyan-400 hover:bg-cyan-500/10">
            <Plus className="h-4 w-4 mr-2" />
            {t.loadMore}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020817] relative space-background">

      {/* 顶部导航 */}
      <div className="border-b border-cyan-500/30 bg-[#0a1628]/80 backdrop-blur-md relative z-10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10"
            onClick={() => router.push('/')}
          >
            <Home className="h-4 w-4 mr-2" />
            {t.home}
          </Button>
          <LanguageSelector />
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-6 py-12 relative z-10">
        {/* 选项卡 */}
        <div className="max-w-4xl mx-auto mb-12 relative">
          <div className="flex justify-center gap-6 mb-12">
            <Card
              className={`cursor-pointer transition-all ${
                selectedMode === 'import' ? 'ring-2 ring-cyan-500 shadow-xl shadow-cyan-500/30' : 'hover:shadow-lg'
              } bg-[#0d1b2a]/60 backdrop-blur-sm border-cyan-500/30`}
              onClick={() => setSelectedMode('import')}
            >
              <CardContent className="p-6 text-center min-w-[180px]">
                <div className="flex justify-center mb-3">
                  <div className="p-3 bg-gradient-to-br from-pink-400 to-purple-400 rounded-xl">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2 text-[#CFFAFE]">{t.importFile}</h3>
                <p className="text-sm text-[#CFFAFE]/70">{t.uploadFile}</p>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all ${
                selectedMode === 'paste' ? 'ring-2 ring-cyan-500 shadow-xl shadow-cyan-500/30' : 'hover:shadow-lg'
              } bg-[#0d1b2a]/60 backdrop-blur-sm border-cyan-500/30`}
              onClick={() => setSelectedMode('paste')}
            >
              <CardContent className="p-6 text-center min-w-[180px]">
                <div className="flex justify-center mb-3">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                    <FileText className="h-8 w-8 text-white" />
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2 text-[#CFFAFE]">{t.pasteText}</h3>
                <p className="text-sm text-[#CFFAFE]/70">{t.pasteContent}</p>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all ${
                selectedMode === 'generate' ? 'ring-2 ring-cyan-500 shadow-xl shadow-cyan-500/30' : 'hover:shadow-lg'
              } bg-[#0d1b2a]/60 backdrop-blur-sm border-cyan-500/30`}
              onClick={() => setSelectedMode('generate')}
            >
              <CardContent className="p-6 text-center min-w-[180px]">
                <div className="flex justify-center mb-3">
                  <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl">
                    <Sparkles className="h-8 w-8 text-white" />
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2 text-[#CFFAFE]">{t.generate}</h3>
                <p className="text-sm text-[#CFFAFE]/70">{t.describeContent}</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="relative">
          {selectedMode === 'paste' && renderPasteMode()}
          {selectedMode === 'generate' && renderGenerateMode()}
          {selectedMode === 'import' && renderImportMode()}
        </div>
      </div>
    </div>
  );
}
