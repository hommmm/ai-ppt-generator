'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { presentations } from '@/lib/data';
import { translations } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { LanguageSelector } from '@/components/LanguageSelector';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Share2,
  Sparkles,
  User,
  Edit,
  Trash2,
  Check,
  X,
} from 'lucide-react';

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const presentation = presentations.find(p => p.id === params.id);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editingContent, setEditingContent] = useState<any>(null);

  if (!presentation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-[#CFFAFE]">{t.notFound}</h1>
          <Button onClick={() => router.push('/')}>{t.backToHome}</Button>
        </div>
      </div>
    );
  }

  const currentSlide = presentation.slides[currentSlideIndex];

  const goToPreviousSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const goToNextSlide = () => {
    if (currentSlideIndex < presentation.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  const startEditing = () => {
    setEditingContent(JSON.parse(JSON.stringify(currentSlide.content)));
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditingContent(null);
  };

  const saveEditing = () => {
    // In a real app, you would update the presentation data here
    // For now, we just exit editing mode
    setIsEditing(false);
    setEditingContent(null);
  };

  const updateEditingField = (field: string, value: string) => {
    setEditingContent({
      ...editingContent,
      [field]: value,
    });
  };

  const updateEditingSection = (index: number, field: string, value: string) => {
    const updatedSections = [...editingContent.sections];
    updatedSections[index] = {
      ...updatedSections[index],
      [field]: value,
    };
    setEditingContent({
      ...editingContent,
      sections: updatedSections,
    });
  };

  const addSection = () => {
    setEditingContent({
      ...editingContent,
      sections: [
        ...(editingContent.sections || []),
        {
          title: '新标题',
          description: '新内容描述',
        },
      ],
    });
  };

  const removeSection = (index: number) => {
    const updatedSections = editingContent.sections.filter((_: any, i: number) => i !== index);
    setEditingContent({
      ...editingContent,
      sections: updatedSections,
    });
  };

  return (
    <div className="flex h-screen bg-[#020817] overflow-hidden relative space-background">
      {/* 顶部工具栏 */}
      <header className="fixed top-0 left-0 right-0 bg-[#0a1628]/80 backdrop-blur-md border-b border-cyan-500/30 px-6 py-3 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10"
              onClick={() => router.push('/')}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              {t.backToHome}
            </Button>
            <div className="text-[#CFFAFE] font-bold">{presentation.title}</div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
              <User className="h-4 w-4 mr-2" />
              {t.theme}
            </Button>
            <Button variant="ghost" size="sm" className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
              <Share2 className="h-4 w-4 mr-2" />
              {t.share}
            </Button>
            <Button variant="ghost" size="sm" className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
              <Sparkles className="h-4 w-4 mr-2" />
              {t.agent}
            </Button>
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold">
              <Save className="h-4 w-4 mr-2" />
              {t.present}
            </Button>
            <LanguageSelector />
          </div>
        </div>
      </header>

      {/* 主要内容区 - 左右布局 */}
      <div className="flex flex-1 pt-16">
        {/* 左侧：幻灯片预览区 */}
        <div className="flex-1 flex flex-col bg-[#0a1628]/40 backdrop-blur-sm">
          {/* 幻灯片导航 */}
          <div className="flex items-center justify-center gap-4 p-4 border-b border-cyan-500/30">
            <Button
              variant="ghost"
              size="sm"
              className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10"
              onClick={goToPreviousSlide}
              disabled={currentSlideIndex === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              {t.previousSlide}
            </Button>
            <span className="text-[#CFFAFE] font-semibold">
              {currentSlideIndex + 1} / {presentation.slides.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10"
              onClick={goToNextSlide}
              disabled={currentSlideIndex === presentation.slides.length - 1}
            >
              {t.nextSlide}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          {/* 幻灯片预览 */}
          <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
            <div className="relative w-full max-w-5xl aspect-video bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628] rounded-xl shadow-2xl border border-cyan-500/30 overflow-hidden">
              {/* 幻灯片内容 */}
              <div className="relative z-10 h-full flex flex-col p-12">
                {currentSlide.content.title && (
                  <div className="mb-8">
                    <h1 className="text-5xl font-bold text-[#CFFAFE] mb-4">
                      {currentSlide.content.title}
                    </h1>
                    {currentSlide.content.subtitle && (
                      <p className="text-xl text-[#CFFAFE]/80">
                        {currentSlide.content.subtitle}
                      </p>
                    )}
                  </div>
                )}

                {currentSlide.content.sections && (
                  <div className="flex-1 overflow-auto">
                    <div className="grid grid-cols-2 gap-6">
                      {currentSlide.content.sections.map((section, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-start gap-3">
                            <div className="text-cyan-400 text-sm font-mono mt-1">
                              {String(index + 1).padStart(2, '0')}
                            </div>
                            <div className="flex-1 border-t border-cyan-500/30 pt-3">
                              <h3 className="text-lg font-bold text-[#CFFAFE] mb-2">
                                {section.title}
                              </h3>
                              <p className="text-sm text-[#CFFAFE]/70 leading-relaxed">
                                {section.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 缩略图列表 */}
          <div className="border-t border-cyan-500/30 bg-[#0a1628]/80 backdrop-blur-md p-4">
            <ScrollArea className="w-full">
              <div className="flex gap-2">
                {presentation.slides.map((slide, index) => (
                  <div
                    key={slide.id}
                    onClick={() => setCurrentSlideIndex(index)}
                    className={`
                      relative aspect-video w-32 flex-shrink-0 rounded-lg cursor-pointer transition-all border-2
                      ${currentSlideIndex === index
                        ? 'border-cyan-500 shadow-lg shadow-cyan-500/50'
                        : 'border-zinc-700 hover:border-zinc-600'
                      }
                    `}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628] rounded-lg p-2 flex items-center justify-center">
                      <div className="text-[#CFFAFE] text-[8px] font-bold text-center line-clamp-3">
                        {slide.content.title}
                      </div>
                    </div>
                    <div className="absolute bottom-1 right-1 bg-[#0d1b2a]/90 text-[#CFFAFE] text-[8px] px-1 rounded">
                      {index + 1}
                    </div>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  className="aspect-video w-32 flex-shrink-0 border-2 border-dashed border-cyan-500/30 hover:border-cyan-500/50 hover:bg-cyan-500/10"
                >
                  <Plus className="h-4 w-4 text-[#CFFAFE]/60" />
                </Button>
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* 右侧：卡片编辑区 */}
        <aside className="w-96 bg-[#0a1628]/80 backdrop-blur-md border-l border-cyan-500/30 flex flex-col">
          <div className="p-4 border-b border-cyan-500/30">
            <h2 className="text-lg font-bold text-[#CFFAFE]">{t.cardEdit}</h2>
            <p className="text-sm text-[#CFFAFE]/60">{t.slideNumber} {currentSlideIndex + 1}</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* 编辑模式 */}
              {isEditing && editingContent ? (
                <div className="space-y-4">
                  {/* 标题编辑 */}
                  <div>
                    <label className="text-sm font-semibold text-[#CFFAFE] mb-2 block">
                      {t.title || '标题'}
                    </label>
                    <Input
                      value={editingContent.title || ''}
                      onChange={(e) => updateEditingField('title', e.target.value)}
                      className="bg-[#0a1628]/40 border-cyan-500/30 text-[#CFFAFE]"
                      placeholder="输入标题"
                    />
                  </div>

                  {/* 副标题编辑 */}
                  <div>
                    <label className="text-sm font-semibold text-[#CFFAFE] mb-2 block">
                      {t.subtitle || '副标题'}
                    </label>
                    <Input
                      value={editingContent.subtitle || ''}
                      onChange={(e) => updateEditingField('subtitle', e.target.value)}
                      className="bg-[#0a1628]/40 border-cyan-500/30 text-[#CFFAFE]"
                      placeholder="输入副标题（可选）"
                    />
                  </div>

                  {/* 内容区块编辑 */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-semibold text-[#CFFAFE]">
                        {t.contentSections || '内容区块'}
                      </label>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={addSection}
                        className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 h-7"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        添加区块
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {editingContent.sections?.map((section: any, index: number) => (
                        <div key={index} className="bg-[#0a1628]/40 border border-cyan-500/20 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-cyan-400 font-mono">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeSection(index)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-6 w-6 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          <Input
                            value={section.title}
                            onChange={(e) => updateEditingSection(index, 'title', e.target.value)}
                            className="bg-[#0a1628]/60 border-cyan-500/20 text-[#CFFAFE] mb-2 text-sm"
                            placeholder="区块标题"
                          />
                          <Textarea
                            value={section.description}
                            onChange={(e) => updateEditingSection(index, 'description', e.target.value)}
                            className="bg-[#0a1628]/60 border-cyan-500/20 text-[#CFFAFE] text-xs min-h-[60px]"
                            placeholder="区块内容描述"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 保存/取消按钮 */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={saveEditing}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      保存
                    </Button>
                    <Button
                      onClick={cancelEditing}
                      variant="outline"
                      className="flex-1 border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10"
                    >
                      <X className="h-4 w-4 mr-2" />
                      取消
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {/* 预览模式 */}
                  <div className="bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628] rounded-lg border border-cyan-500/30 p-6">
                    {currentSlide.content.title && (
                      <div className="mb-4">
                        <h3 className="text-2xl font-bold text-[#CFFAFE] mb-2">
                          {currentSlide.content.title}
                        </h3>
                        {currentSlide.content.subtitle && (
                          <p className="text-sm text-[#CFFAFE]/80">
                            {currentSlide.content.subtitle}
                          </p>
                        )}
                      </div>
                    )}

                    {currentSlide.content.sections && (
                      <div className="space-y-3">
                        {currentSlide.content.sections.map((section, index) => (
                          <div key={index} className="border-t border-cyan-500/20 pt-3">
                            <h4 className="text-sm font-bold text-[#CFFAFE] mb-1">
                              {section.title}
                            </h4>
                            <p className="text-xs text-[#CFFAFE]/70 leading-relaxed">
                              {section.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 编辑工具 */}
                  <div className="space-y-3">
                    <Button
                      onClick={startEditing}
                      className="w-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      {t.editContent}
                    </Button>
                    <Button className="w-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      <Sparkles className="h-4 w-4 mr-2" />
                      {t.aiOptimize}
                    </Button>
                    <Button className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30">
                      <Trash2 className="h-4 w-4 mr-2" />
                      {t.deleteSlide}
                    </Button>
                  </div>

                  {/* 属性设置 */}
                  <div className="border-t border-cyan-500/30 pt-4">
                    <h3 className="text-sm font-bold text-[#CFFAFE] mb-3">{t.slideProperties}</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-[#CFFAFE]/70">
                        <span>{t.slideType}</span>
                        <span className="text-cyan-400">{t.contentSlide}</span>
                      </div>
                      <div className="flex justify-between text-[#CFFAFE]/70">
                        <span>{t.background}</span>
                        <span className="text-cyan-400">{t.gradient}</span>
                      </div>
                      <div className="flex justify-between text-[#CFFAFE]/70">
                        <span>{t.animation}</span>
                        <span className="text-cyan-400">{t.fadeIn}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}
