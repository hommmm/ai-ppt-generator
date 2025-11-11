'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { presentations as staticPresentations } from '@/lib/data';
import { translations } from '@/lib/i18n';
import { useLanguage } from '@/lib/language-context';
import { LanguageSelector } from '@/components/LanguageSelector';
import {
  Search,
  Plus,
  FileText,
  Share2,
  Globe,
  Sparkles,
  LayoutTemplate,
  MessageSquare,
  Book,
  FileBarChart,
  BarChart3,
  ChevronDown,
  Grid3x3,
  Clock,
  Star,
  SortDesc,
  List,
  Trash2,
} from 'lucide-react';

interface GeneratedPresentation {
  id: string;
  title: string;
  sectionsCount: number;
  createdAt: string;
  path: string;
  thumbnail: string;
}

interface CardPresentation {
  id: string;
  title: string;
  description: string;
  image: string;
  user: string;
  timeAgo: string;
  isGenerated?: boolean;
  path?: string;
  updatedAt?: string;
  thumbnail?: string;
}

export default function Home() {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [generatedPresentations, setGeneratedPresentations] = useState<GeneratedPresentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchGeneratedPresentations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchGeneratedPresentations = async () => {
    try {
      const response = await fetch('/api/presentations/save');
      if (response.ok) {
        const data = await response.json();
        setGeneratedPresentations(data.presentations || []);
      }
    } catch (error) {
      console.error('Failed to fetch presentations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const deletePresentation = async (id: string) => {
    if (!confirm(t.confirmDelete || 'Are you sure you want to delete this presentation?')) {
      return;
    }

    try {
      const response = await fetch(`/api/presentations/save?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchGeneratedPresentations();
      }
    } catch (error) {
      console.error('Failed to delete presentation:', error);
    }
  };

  // Combine static and generated presentations
  const allPresentations: CardPresentation[] = [
    ...generatedPresentations.map(p => ({
      id: p.id,
      title: p.title,
      description: `${p.sectionsCount} ${t.sections || 'sections'}`,
      image: p.thumbnail || '/images/presentation-default.svg',
      thumbnail: p.thumbnail || '/images/presentation-default.svg',
      user: t.generatedByAI || 'Generated',
      timeAgo: new Date(p.createdAt).toLocaleDateString(),
      isGenerated: true,
      path: p.path,
      updatedAt: `上次修改于 ${Math.floor((Date.now() - new Date(p.createdAt).getTime()) / (1000 * 60 * 60 * 24))}${t.daysAgo || '天前'}`,
    })),
    ...staticPresentations.map(p => ({
      id: p.id,
      title: p.title,
      description: `${p.slides.length} slides`,
      image: p.thumbnail,
      thumbnail: p.thumbnail,
      user: p.author,
      timeAgo: p.updatedAt,
      isGenerated: false,
      updatedAt: p.updatedAt,
    })),
  ];

  // Filter presentations based on search query
  const filteredPresentations = allPresentations.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen space-background">
      {/* 左侧边栏 */}
      <aside className="w-60 bg-[#0a1628]/80 backdrop-blur-md border-r border-cyan-500/30 flex flex-col">
        {/* 工作区选择器 */}
        <div className="p-4">
          <div className="flex items-center gap-2 p-2 hover:bg-cyan-500/10 rounded-lg cursor-pointer transition-colors glow-border">
            <Avatar className="h-8 w-8 bg-gradient-to-br from-cyan-500 to-blue-500 text-white flex items-center justify-center">
              <span className="text-sm font-bold">C</span>
            </Avatar>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[#CFFAFE]">{t.workspace}</div>
            </div>
            <ChevronDown className="h-4 w-4 text-[#CFFAFE]" />
          </div>
        </div>

        {/* 搜索框 */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#CFFAFE]" />
            <Input
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-[#0d1b2a] border-cyan-500/30 text-[#CFFAFE] placeholder:text-zinc-400 focus:border-cyan-500"
            />
          </div>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 overflow-y-auto p-2">
          <div className="space-y-1">
            <Link href="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium bg-cyan-500/20 text-[#CFFAFE] rounded-lg glow-border">
              <FileText className="h-4 w-4" />
              {t.openqAI}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-200 hover:bg-cyan-500/10 hover:text-white rounded-lg transition-colors">
              <Share2 className="h-4 w-4" />
              {t.sharedWithYou}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-200 hover:bg-cyan-500/10 hover:text-white rounded-lg transition-colors">
              <Globe className="h-4 w-4" />
              {t.websites}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-200 hover:bg-cyan-500/10 hover:text-white rounded-lg transition-colors">
              <Sparkles className="h-4 w-4" />
              {t.aiComponents}
            </Link>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs font-semibold text-[#CFFAFE] uppercase tracking-wider">{t.folders}</span>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-[#CFFAFE] hover:text-white hover:bg-cyan-500/10">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-2 p-4 text-center">
              <p className="text-sm text-[#CFFAFE]/80 mb-2">{t.organizeFolders}</p>
              <Button variant="link" className="text-cyan-400 text-sm hover:text-cyan-300">
                {t.createFolder}
              </Button>
            </div>
          </div>

          <div className="mt-6 space-y-1">
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <LayoutTemplate className="h-4 w-4" />
              {t.templates}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <MessageSquare className="h-4 w-4" />
              {t.themes}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <Book className="h-4 w-4" />
              {t.customFonts}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <FileBarChart className="h-4 w-4" />
              {t.trash}
            </Link>
          </div>

          <div className="mt-6 space-y-1">
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <BarChart3 className="h-4 w-4" />
              {t.settings}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <MessageSquare className="h-4 w-4" />
              {t.support}
            </Link>
            <Link href="#" className="flex items-center gap-3 px-3 py-2 text-sm text-[#CFFAFE]/80 hover:bg-cyan-500/10 hover:text-[#CFFAFE] rounded-lg transition-colors">
              <Share2 className="h-4 w-4" />
              {t.feedback}
            </Link>
          </div>
        </nav>

        {/* 底部Logo */}
        <div className="p-4">
          <div className="flex items-center justify-center gap-3 p-3 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-lg">
            <Image
              src="https://ugc.same-assets.com/lVCm9NxFxgEI4cM1PzPyDSGEzqHiGqL3.png"
              alt="Q Logo"
              width={48}
              height={48}
              className="rounded-lg drop-shadow-[0_0_10px_rgba(0,229,255,0.5)]"
            />
            <div className="text-center">
              <div className="text-sm font-bold text-[#CFFAFE]">Q</div>
              <div className="text-xs text-[#CFFAFE]/70">{t.poweredBy}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部导航 */}
        <header className="bg-[#0a1628]/80 backdrop-blur-md border-b border-cyan-500/30 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Link href="/create">
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-semibold glow-border">
                  <Plus className="h-4 w-4 mr-2" />
                  {t.newButton}
                  <Badge className="ml-2 bg-cyan-600 text-white">AI</Badge>
                </Button>
              </Link>
              <Link href="/import">
                <Button variant="outline" className="border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10 hover:text-[#CFFAFE]">
                  <Share2 className="h-4 w-4 mr-2" />
                  {t.import}
                </Button>
              </Link>
              <LanguageSelector />
            </div>
          </div>

          {/* 筛选和排序 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="text-sm text-[#CFFAFE] hover:text-[#CFFAFE] hover:bg-cyan-500/10">
                <Grid3x3 className="h-4 w-4 mr-2" />
                {t.allNav}
              </Button>
              <Button variant="ghost" size="sm" className="text-sm text-[#CFFAFE]/70 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
                <Clock className="h-4 w-4 mr-2" />
                {t.recentlyViewed}
              </Button>
              <Button variant="ghost" size="sm" className="text-sm text-[#CFFAFE]/70 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
                <Star className="h-4 w-4 mr-2" />
                {t.createdByYou}
              </Button>
              <Button variant="ghost" size="sm" className="text-sm text-[#CFFAFE]/70 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
                <Star className="h-4 w-4 mr-2" />
                {t.favorites}
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="text-[#CFFAFE]/70 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
                <SortDesc className="h-4 w-4 mr-2" />
                {t.grid}
              </Button>
              <Button variant="ghost" size="sm" className="text-[#CFFAFE]/70 hover:text-[#CFFAFE] hover:bg-cyan-500/10">
                <List className="h-4 w-4 mr-2" />
                {t.list}
              </Button>
            </div>
          </div>
        </header>

        {/* PPT 卡片网格 */}
        <div className="flex-1 overflow-y-auto p-6 relative">
          {/* 星空背景图片层 */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* 背景图片 */}
            <Image
              src="/space-nebula.webp"
              alt="Space Background"
              fill
              className="object-cover opacity-30"
              style={{ objectPosition: 'center' }}
              priority
            />
            {/* 渐变叠加层 */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#020817]/50 via-transparent to-[#0a1628]/50" />

            {/* 动态光晕效果 */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/12 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-purple-500/12 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 relative z-10">
            {isLoading ? (
              <div className="col-span-full flex justify-center items-center py-10">
                <span className="text-[#CFFAFE] text-lg">{t.loading || '加载中...'}</span>
              </div>
            ) : filteredPresentations.length === 0 ? (
              <div className="col-span-full flex flex-col justify-center items-center py-20">
                <Search className="h-16 w-16 text-[#CFFAFE]/30 mb-4" />
                <span className="text-[#CFFAFE] text-lg">{language === 'zh' ? '没有找到匹配的演示文稿' : language === 'ja' ? '一致するプレゼンテーションが見つかりません' : 'No presentations found'}</span>
              </div>
            ) : (
              filteredPresentations.map((ppt) => (
                <div key={ppt.id} className="relative group">
                  <Link href={ppt.isGenerated ? ppt.path || `/editor/${ppt.id}` : `/editor/${ppt.id}`}>
                    <Card className="group cursor-pointer bg-[#0d1b2a]/60 backdrop-blur-sm border-cyan-500/30 hover:border-cyan-500 transition-all duration-300 ease-out hover:shadow-2xl hover:shadow-cyan-500/30 glow-border hover:scale-[1.03] hover:-translate-y-2 overflow-hidden">
                      <div className="aspect-video relative overflow-hidden rounded-t-xl bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
                        <img
                          src={ppt.image}
                          alt={ppt.title}
                          className="w-full h-full object-cover opacity-95 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-[#0a1628]/30 to-transparent">
                          <div className="text-white text-center px-4">
                            <h3 className="text-lg font-bold drop-shadow-[0_0_15px_rgba(0,0,0,0.8)] line-clamp-2">{ppt.title}</h3>
                          </div>
                        </div>
                      </div>
                      <CardContent className="px-4 pt-2.5 pb-3 bg-[#0d1b2a]/80 backdrop-blur-sm h-[80px] flex flex-col rounded-b-xl">
                        <h3 className="font-semibold text-sm mb-1.5 line-clamp-2 text-[#CFFAFE] leading-[1.35] overflow-hidden text-ellipsis">{ppt.title}</h3>
                        <div className="flex items-center gap-2 text-xs text-[#CFFAFE]/60 mt-auto">
                          <Avatar className="h-5 w-5 bg-gradient-to-br from-cyan-500 to-blue-500 text-white flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold">{ppt.isGenerated ? 'AI' : 'C'}</span>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="text-[#CFFAFE]/80 truncate leading-tight">{ppt.isGenerated ? ppt.user : t.createdBy}</div>
                            <div className="text-[#CFFAFE]/50 truncate leading-tight">
                              {t.lastModified} {ppt.updatedAt ? ppt.updatedAt.replace('上次修改于 ', '').replace('天前', ` ${t.daysAgo}`) : ppt.timeAgo}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                  {ppt.isGenerated && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-[#0a1628]/80 hover:bg-red-600/80 text-red-400 hover:text-white"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        deletePresentation(ppt.id);
                      }}
                      title={t.delete || '删除'}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
