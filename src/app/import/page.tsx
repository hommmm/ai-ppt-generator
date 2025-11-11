'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/language-context';
import { translations } from '@/lib/i18n';
import { LanguageSelector } from '@/components/LanguageSelector';
import { Button } from '@/components/ui/button';
import { Home, Grid3x3, Clock, Star, FileText, Eye, X } from 'lucide-react';

interface Section {
  id: string;
  number: string;
  title: string;
  importance: number;
  difficulty: string;
  time: number;
  slides: number;
  description: string;
  keyPoints: string[];
  chapterTitle: string;
  chapterNumber: string;
  rawSection: Record<string, unknown>;
}

interface DocumentMetadata {
  title?: string;
  subject?: string;
  difficulty_level?: string;
  estimated_duration_minutes?: number;
}

const SECONDS_PER_SLIDE = 30;

export default function ImportPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const t = translations[language];

  const [jsonInput, setJsonInput] = useState('');
  const [sectionsData, setSectionsData] = useState<Section[]>([]);
  const [documentMetadata, setDocumentMetadata] = useState<DocumentMetadata | null>(null);
  const [selectedSections, setSelectedSections] = useState<Set<string>>(new Set());
  const [currentFilters, setCurrentFilters] = useState({
    importance: 'all',
    difficulty: 'all',
    time: 120,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [filteredData, setFilteredData] = useState<Section[]>([]);
  const [showContent, setShowContent] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [slidesPerPage, setSlidesPerPage] = useState(4);
  const itemsPerPage = 6;

  const [showPreview, setShowPreview] = useState(false);
  const [previewSection, setPreviewSection] = useState<Section | null>(null);
  const [showFullPreview, setShowFullPreview] = useState(false);

  const extractSectionsFromJSON = (jsonData: Record<string, unknown>): Section[] => {
    const sections: Section[] = [];

    if (jsonData.document_metadata) {
      setDocumentMetadata(jsonData.document_metadata);
    }

    if (jsonData.chapters && Array.isArray(jsonData.chapters)) {
      (jsonData.chapters as Record<string, unknown>[]).forEach((chapter) => {
        if (chapter.sections && Array.isArray(chapter.sections)) {
          (chapter.sections as Record<string, unknown>[]).forEach((section) => {
            // @ts-ignore - Dynamic JSON parsing
            const estimatedSlides: number = section.estimated_slides || calculateEstimatedSlides(section);
            const estimatedMinutes = Math.ceil((estimatedSlides * SECONDS_PER_SLIDE) / 60);

            const sectionData: Section = {
              // @ts-ignore - Dynamic JSON parsing
              id: section.section_id || section.section_number,
              // @ts-ignore - Dynamic JSON parsing
              number: section.section_number,
              // @ts-ignore - Dynamic JSON parsing
              title: section.title,
              // @ts-ignore - Dynamic JSON parsing
              importance: section.importance_score || 5,
              // @ts-ignore - Dynamic JSON parsing
              difficulty: section.main_content?.introduction?.difficulty_level ||
                         // @ts-ignore - Dynamic JSON parsing
                         chapter.difficulty_level || 'medium',
              time: estimatedMinutes,
              slides: estimatedSlides,
              // @ts-ignore - Dynamic JSON parsing
              description: section.main_content?.introduction?.text || '',
              keyPoints: extractKeyPoints(section),
              // @ts-ignore - Dynamic JSON parsing
              chapterTitle: chapter.title,
              // @ts-ignore - Dynamic JSON parsing
              chapterNumber: chapter.chapter_number,
              rawSection: section,
            };
            sections.push(sectionData);
          });
        }
      });
    }

    return sections;
  };

  const calculateEstimatedSlides = (section: Record<string, unknown>): number => {
    let slideCount = 1;

    // @ts-ignore - Dynamic JSON parsing
    if (section.main_content?.key_points) {
      // @ts-ignore - Dynamic JSON parsing
      slideCount += Math.ceil(section.main_content.key_points.length / 3);
    }

    // @ts-ignore - Dynamic JSON parsing
    if (section.knowledge_highlights) {
      // @ts-ignore - Dynamic JSON parsing
      slideCount += Math.ceil(section.knowledge_highlights.length / 2);
    }

    // @ts-ignore - Dynamic JSON parsing
    if (section.main_content?.worked_examples) {
      // @ts-ignore - Dynamic JSON parsing
      slideCount += section.main_content.worked_examples.length;
    }

    return slideCount;
  };

  const extractKeyPoints = (section: Record<string, unknown>): string[] => {
    const points: string[] = [];

    const mainContent = section.main_content as Record<string, unknown> | undefined;
    if (mainContent?.key_points && Array.isArray(mainContent.key_points)) {
      mainContent.key_points.forEach((kp) => {
        const keyPoint = kp as Record<string, unknown>;
        if (keyPoint.point && typeof keyPoint.point === 'string') {
          points.push(keyPoint.point);
        }
      });
    }

    if (section.knowledge_highlights && Array.isArray(section.knowledge_highlights)) {
      section.knowledge_highlights.forEach((kh) => {
        const highlight = kh as Record<string, unknown>;
        if (highlight.content && typeof highlight.content === 'string' && points.length < 5) {
          points.push(highlight.content);
        }
      });
    }

    return points.slice(0, 5);
  };

  const loadJSON = () => {
    setError('');
    setSuccess('');

    if (!jsonInput.trim()) {
      setError(t.pleaseInputJson);
      return;
    }

    try {
      const data = JSON.parse(jsonInput);

      const sections = extractSectionsFromJSON(data);

      if (sections.length === 0) {
        throw new Error('No sections found in JSON data');
      }

      sections.sort((a, b) => {
        const numA = parseFloat(a.number.replace(/[^\d.]/g, ''));
        const numB = parseFloat(b.number.replace(/[^\d.]/g, ''));
        return numA - numB;
      });

      setSectionsData(sections);
      setFilteredData(sections);

      // Default: select all sections
      const allIds = new Set(sections.map(s => s.id));
      setSelectedSections(allIds);

      setSuccess(`${t.successfullyLoaded} ${sections.length} ${t.sections}!`);

      setTimeout(() => {
        setShowContent(true);
      }, 1000);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`${t.jsonParseError}: ${errorMessage}`);
      console.error(error);
    }
  };

  const applyFilters = useCallback(() => {
    const filtered = sectionsData.filter(section => {
      let match = true;

      if (currentFilters.importance !== 'all') {
        match = match && section.importance == parseInt(currentFilters.importance);
      }

      if (currentFilters.difficulty !== 'all') {
        match = match && section.difficulty === currentFilters.difficulty;
      }

      if (currentFilters.time < 120) {
        match = match && section.time <= currentFilters.time;
      }

      return match;
    });

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [sectionsData, currentFilters]);

  useEffect(() => {
    if (sectionsData.length > 0) {
      applyFilters();
    }
  }, [applyFilters, sectionsData.length]);

  const toggleSelection = (sectionId: string) => {
    const newSelection = new Set(selectedSections);
    if (newSelection.has(sectionId)) {
      newSelection.delete(sectionId);
    } else {
      newSelection.add(sectionId);
    }
    setSelectedSections(newSelection);
  };

  const selectAll = () => {
    const allIds = new Set(filteredData.map(s => s.id));
    setSelectedSections(allIds);
  };

  const clearSelection = () => {
    setSelectedSections(new Set());
  };

  const totalTime = Array.from(selectedSections)
    .map(id => sectionsData.find(s => s.id === id))
    .reduce((sum, section) => sum + (section ? section.time : 0), 0);

  const totalSlides = Array.from(selectedSections)
    .map(id => sectionsData.find(s => s.id === id))
    .reduce((sum, section) => sum + (section ? section.slides : 0), 0);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pageData = filteredData.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const generateThumbnail = (title: string, sectionsCount: number): string => {
    const shortTitle = title.length > 35 ? title.substring(0, 35) + '...' : title;
    const thumbnail = `data:image/svg+xml,${encodeURIComponent(`
      <svg width="800" height="450" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#0a1628;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#0d1b2a;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#0a1628;stop-opacity:1" />
          </linearGradient>
          <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#06b6d4;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#0ea5e9;stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#bg)"/>
        <circle cx="100" cy="100" r="150" fill="#06b6d4" opacity="0.05"/>
        <circle cx="700" cy="350" r="200" fill="#0ea5e9" opacity="0.05"/>
        <g transform="translate(50, 120)">
          <text x="350" y="0" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="#CFFAFE" text-anchor="middle">${shortTitle}</text>
        </g>
        <g transform="translate(200, 200)">
          <rect x="0" y="0" width="180" height="120" rx="12" fill="url(#accent)" opacity="0.2"/>
          <rect x="5" y="5" width="170" height="110" rx="10" fill="#0d1b2a"/>
          <rect x="15" y="20" width="80" height="8" rx="4" fill="#06b6d4" opacity="0.6"/>
          <rect x="15" y="35" width="120" height="6" rx="3" fill="#CFFAFE" opacity="0.3"/>
          <rect x="15" y="48" width="100" height="6" rx="3" fill="#CFFAFE" opacity="0.3"/>
          <rect x="15" y="61" width="140" height="6" rx="3" fill="#CFFAFE" opacity="0.3"/>
          <rect x="100" y="75" width="60" height="30" rx="4" fill="#06b6d4" opacity="0.2"/>
        </g>
        <g transform="translate(420, 200)">
          <circle cx="60" cy="60" r="55" fill="url(#accent)" opacity="0.2"/>
          <text x="60" y="75" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="#CFFAFE" text-anchor="middle">${sectionsCount}</text>
          <text x="60" y="140" font-family="Arial, sans-serif" font-size="14" fill="#CFFAFE" text-anchor="middle" opacity="0.7">Sections</text>
        </g>
        <text x="400" y="400" font-family="Arial, sans-serif" font-size="16" fill="#CFFAFE" text-anchor="middle" opacity="0.5">AI Generated Course</text>
      </svg>
    `)}`;
    return thumbnail;
  };

  const generatePresentation = async () => {
    if (selectedSections.size === 0) return;

    const selectedData = Array.from(selectedSections)
      .map(id => sectionsData.find(s => s.id === id))
      .filter((s): s is Section => !!s)
      .sort((a, b) => {
        const numA = parseFloat(a.number.replace(/[^\d.]/g, ''));
        const numB = parseFloat(b.number.replace(/[^\d.]/g, ''));
        return numA - numB;
      });

    // Generate HTML presentation
    const html = generateHTMLPresentation(selectedData);

    // Generate custom thumbnail
    const thumbnail = generateThumbnail(
      documentMetadata?.title || 'Course Presentation',
      selectedData.length
    );

    // Save to server
    try {
      setSuccess('Creating presentation...');
      const response = await fetch('/api/presentations/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html,
          title: documentMetadata?.title || 'Course Presentation',
          sectionsCount: selectedData.length,
          thumbnail,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setSuccess('✅ Presentation created successfully! Redirecting...');
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError('Failed to create presentation');
      }
    } catch (error) {
      console.error('Failed to save presentation:', error);
      setError('Failed to create presentation');
    }
  };

  const generateHTMLPresentation = (sections: Section[]): string => {
    const totalSlides = sections.reduce((sum, s) => sum + s.slides, 0);
    const totalMinutes = Math.ceil((totalSlides * SECONDS_PER_SLIDE) / 60);

    let slidesHTML = '';

    // Cover slide
    slidesHTML += `
      <div class="slide active">
        <div class="slide-content">
          <h1 style="font-size: 48px; margin-bottom: 20px; background: linear-gradient(135deg, #06b6d4 0%, #0ea5e9 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; font-weight: 800;">${documentMetadata?.title || 'Course Presentation'}</h1>
          ${documentMetadata?.subject ? `<p style="font-size: 24px; color: #CFFAFE; opacity: 0.8; margin-bottom: 40px;">${documentMetadata.subject}</p>` : ''}
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-top: 40px;">
            <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 30px; border-radius: 15px; text-align: center;">
              <div style="font-size: 48px; color: #06b6d4; font-weight: bold;">${sections.length}</div>
              <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px; font-size: 18px;">Sections</div>
            </div>
            <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 30px; border-radius: 15px; text-align: center;">
              <div style="font-size: 48px; color: #06b6d4; font-weight: bold;">~${totalMinutes}</div>
              <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px; font-size: 18px;">Minutes</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Section slides
    sections.forEach((section, index) => {
      const sectionMinutes = Math.ceil((section.slides * SECONDS_PER_SLIDE) / 60);

      // Section title slide
      slidesHTML += `
        <div class="slide">
          <div class="slide-content">
            <div style="background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); color: white; padding: 15px 30px; border-radius: 50px; display: inline-block; margin-bottom: 30px; box-shadow: 0 8px 24px rgba(6,182,212,0.3);">
              ${section.number}
            </div>
            <h1 style="font-size: 42px; margin-bottom: 30px; color: #CFFAFE; font-weight: 800;">${section.title}</h1>
            <p style="font-size: 20px; color: #CFFAFE; opacity: 0.8; line-height: 1.8; margin-bottom: 40px;">${section.description}</p>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">
              <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 20px; border-radius: 10px; text-align: center;">
                <div style="font-size: 32px; color: #06b6d4; font-weight: bold;">${section.importance}/10</div>
                <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px;">Importance</div>
              </div>
              <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 20px; border-radius: 10px; text-align: center;">
                <div style="font-size: 32px; color: #06b6d4; font-weight: bold;">~${sectionMinutes}</div>
                <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px;">Minutes</div>
              </div>
              <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 20px; border-radius: 10px; text-align: center;">
                <div style="font-size: 24px; color: #06b6d4; font-weight: bold; text-transform: capitalize;">${section.difficulty}</div>
                <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px;">Difficulty</div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Key points slide
      if (section.keyPoints.length > 0) {
        slidesHTML += `
          <div class="slide">
            <div class="slide-content">
              <h2 style="font-size: 36px; margin-bottom: 40px; color: #06b6d4; font-weight: 800;">🎯 Key Points - ${section.number}</h2>
              ${section.keyPoints.map((point, idx) => `
                <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 25px; margin-bottom: 20px; border-radius: 10px; border-left: 5px solid #06b6d4;">
                  <div style="font-size: 18px; font-weight: bold; color: #06b6d4; margin-bottom: 10px;">Point ${idx + 1}</div>
                  <p style="font-size: 20px; color: #CFFAFE; opacity: 0.9; line-height: 1.6;">${point}</p>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    });

    // Summary slide
    slidesHTML += `
      <div class="slide">
        <div class="slide-content">
          <h1 style="font-size: 42px; margin-bottom: 40px; color: #06b6d4; font-weight: 800;">📝 Course Summary</h1>
          <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 30px; border-radius: 15px; margin-bottom: 30px;">
            <h3 style="font-size: 24px; color: #06b6d4; margin-bottom: 20px;">✅ Completed Sections</h3>
            ${sections.map(s => `
              <p style="font-size: 18px; margin: 15px 0; color: #CFFAFE; opacity: 0.9;">✓ ${s.number} ${s.title}</p>
            `).join('')}
          </div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px;">
            <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 25px; border-radius: 10px; text-align: center;">
              <div style="font-size: 40px; color: #06b6d4; font-weight: bold;">${totalSlides}</div>
              <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px; font-size: 16px;">Total Slides</div>
            </div>
            <div style="background: rgba(13,27,42,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(6,182,212,0.3); padding: 25px; border-radius: 10px; text-align: center;">
              <div style="font-size: 40px; color: #06b6d4; font-weight: bold;">~${totalMinutes}</div>
              <div style="color: #CFFAFE; opacity: 0.7; margin-top: 10px; font-size: 16px;">Total Minutes</div>
            </div>
          </div>
          <div style="background: linear-gradient(135deg, rgba(254,243,199,0.2) 0%, rgba(253,230,138,0.2) 100%); border: 1px solid rgba(217,119,6,0.3); padding: 30px; border-radius: 15px; text-align: center;">
            <h2 style="font-size: 32px; color: #fbbf24; margin-bottom: 15px;">🎓 Congratulations!</h2>
            <p style="font-size: 20px; color: #CFFAFE; opacity: 0.9;">You've completed the learning materials. Keep up the great work!</p>
          </div>
        </div>
      </div>
    `;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${documentMetadata?.title || 'Course Presentation'}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', 'Arial', 'Microsoft YaHei', sans-serif;
      background: linear-gradient(135deg, #0a1628 0%, #0d1b2a 50%, #0a1628 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      position: relative;
      overflow: hidden;
    }
    body::before {
      content: '';
      position: absolute;
      width: 500px;
      height: 500px;
      background: radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%);
      top: -250px;
      left: -250px;
      animation: float 20s infinite;
    }
    body::after {
      content: '';
      position: absolute;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%);
      bottom: -200px;
      right: -200px;
      animation: float 15s infinite reverse;
    }
    @keyframes float {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      33% { transform: translate(30px, -30px) rotate(120deg); }
      66% { transform: translate(-20px, 20px) rotate(240deg); }
    }
    .presentation-container {
      width: 100%;
      max-width: 1200px;
      aspect-ratio: 16 / 9;
      background: linear-gradient(135deg, #0a1628 0%, #0d1b2a 50%, #0a1628 100%);
      border-radius: 24px;
      box-shadow: 0 25px 80px rgba(0,0,0,0.6), 0 0 1px rgba(6,182,212,0.3);
      overflow: hidden;
      position: relative;
      z-index: 1;
      border: 1px solid rgba(6,182,212,0.2);
    }
    .slide {
      display: none;
      width: 100%;
      height: 100%;
      padding: 60px;
      background: linear-gradient(135deg, #0a1628 0%, #0d1b2a 50%, #0a1628 100%);
    }
    .slide.active {
      display: block;
      animation: slideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(30px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }
    .slide-content {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .fade-in-up {
      animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .stat-card:hover, .metric-card:hover {
      transform: translateY(-5px) scale(1.02);
      box-shadow: 0 15px 40px rgba(14,165,233,0.25);
    }
    .key-point-item:hover {
      transform: translateX(8px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.1);
      border-left-color: #06b6d4;
    }
    .navigation {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 20px;
      align-items: center;
      background: rgba(0,0,0,0.85);
      backdrop-filter: blur(10px);
      padding: 16px 32px;
      border-radius: 50px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.4);
    }
    .nav-btn {
      background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
      color: white;
      border: none;
      padding: 12px 28px;
      border-radius: 30px;
      cursor: pointer;
      font-size: 15px;
      font-weight: 700;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      letter-spacing: 0.3px;
    }
    .nav-btn:hover:not(:disabled) {
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 8px 20px rgba(14,165,233,0.5);
    }
    .nav-btn:active:not(:disabled) {
      transform: translateY(-1px) scale(1.02);
    }
    .nav-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      background: #64748b;
    }
    .slide-indicator {
      color: white;
      font-size: 15px;
      font-weight: 700;
      min-width: 80px;
      text-align: center;
    }
    .gradient-text h1 {
      animation: gradientShift 3s ease infinite;
      background-size: 200% auto;
    }
    @keyframes gradientShift {
      0%, 100% { background-position: 0% center; }
      50% { background-position: 100% center; }
    }
  </style>
</head>
<body>
  <div class="presentation-container">
    ${slidesHTML}
    <div class="navigation">
      <button class="nav-btn" id="prevBtn">← Previous</button>
      <span class="slide-indicator" id="indicator">1 / ${sections.reduce((sum, s) => sum + (s.keyPoints.length > 0 ? 2 : 1), 2)}</span>
      <button class="nav-btn" id="nextBtn">Next →</button>
    </div>
  </div>

  <script>
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const indicator = document.getElementById('indicator');

    function showSlide(n) {
      slides.forEach(slide => slide.classList.remove('active'));
      slides[n].classList.add('active');

      prevBtn.disabled = n === 0;
      nextBtn.disabled = n === totalSlides - 1;

      indicator.textContent = (n + 1) + ' / ' + totalSlides;
    }

    prevBtn.addEventListener('click', () => {
      if (currentSlide > 0) {
        currentSlide--;
        showSlide(currentSlide);
      }
    });

    nextBtn.addEventListener('click', () => {
      if (currentSlide < totalSlides - 1) {
        currentSlide++;
        showSlide(currentSlide);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' && currentSlide > 0) {
        currentSlide--;
        showSlide(currentSlide);
      } else if (e.key === 'ArrowRight' && currentSlide < totalSlides - 1) {
        currentSlide++;
        showSlide(currentSlide);
      }
    });

    showSlide(0);
  </script>
</body>
</html>`;
  };

  const uniqueImportances = [...new Set(sectionsData.map(s => s.importance))].sort((a, b) => b - a);
  const maxTime = Math.max(...sectionsData.map(s => s.time || 0), 120);

  const openPreview = (section: Section) => {
    setPreviewSection(section);
    setShowPreview(true);
  };

  if (!showContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
        {/* Header */}
        <header className="h-16 border-b border-cyan-500/30 bg-[#0a1628]/80 backdrop-blur-sm flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center text-white font-bold">
                Q
              </div>
              <h1 className="text-lg font-semibold text-[#CFFAFE]">{t.importTitle}</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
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
        </header>

        {/* Content */}
        <div className="container mx-auto px-6 py-12 max-w-4xl">
          <div className="bg-[#0a1628]/60 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-[#CFFAFE] mb-4">{t.inputJsonData}</h2>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={t.pasteJsonHere}
              className="w-full h-96 bg-[#0d1b2a] border border-cyan-500/30 rounded-lg p-4 text-[#CFFAFE] font-mono text-sm resize-none focus:outline-none focus:border-cyan-500"
            />

            {error && (
              <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-300">
                ❌ {error}
              </div>
            )}

            {success && (
              <div className="mt-4 bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-green-300">
                ✅ {success}
              </div>
            )}

            <div className="flex gap-4 mt-6">
              <Button
                onClick={loadJSON}
                className="bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white"
              >
                🚀 {t.loadGenerate}
              </Button>
              <Button
                onClick={() => {
                  setJsonInput('');
                  setError('');
                  setSuccess('');
                }}
                variant="outline"
                className="border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10"
              >
                🗑️ {t.clearInput}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main content view (after loading JSON) - REDESIGNED
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
      {/* Header */}
      <header className="h-16 border-b border-cyan-500/30 bg-[#0a1628]/80 backdrop-blur-sm flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center text-white font-bold">
              Q
            </div>
            <h1 className="text-lg font-semibold text-[#CFFAFE]">{t.importTitle}</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-[#CFFAFE]/80 hover:text-[#CFFAFE] hover:bg-cyan-500/10"
            onClick={() => setShowContent(false)}
          >
            ← {t.backToInput}
          </Button>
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
      </header>

      <div className="container mx-auto px-6 py-4">
        {/* Compact Stats Bar */}
        <div className="bg-[#0a1628]/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl p-4 mb-4">
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400">{sectionsData.length}</div>
              <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.totalSections}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400">{filteredData.length}</div>
              <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.filteredSections}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400">{selectedSections.size}</div>
              <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.selectedSections}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400">{totalTime}</div>
              <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.estimatedTime}</div>
            </div>
          </div>
        </div>

        {/* Compact Filters - All in one row */}
        <div className="bg-[#0a1628]/40 backdrop-blur-sm border border-cyan-500/30 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-6 flex-wrap">
            {/* Importance Filter */}
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-cyan-400" />
              <span className="text-sm text-[#CFFAFE]/80 mr-2">{t.importanceLevel}:</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentFilters({ ...currentFilters, importance: 'all' })}
                  className={`px-3 py-1 rounded-full text-xs transition-colors ${
                    currentFilters.importance === 'all'
                      ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white'
                      : 'bg-[#0d1b2a] text-[#CFFAFE]/70 border border-cyan-500/30 hover:bg-cyan-500/10'
                  }`}
                >
                  {t.all}
                </button>
                {uniqueImportances.slice(0, 3).map(imp => (
                  <button
                    key={imp}
                    onClick={() => setCurrentFilters({ ...currentFilters, importance: imp.toString() })}
                    className={`px-3 py-1 rounded-full text-xs transition-colors ${
                      currentFilters.importance === imp.toString()
                        ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white'
                        : 'bg-[#0d1b2a] text-[#CFFAFE]/70 border border-cyan-500/30 hover:bg-cyan-500/10'
                    }`}
                  >
                    {imp}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-2">
              <Grid3x3 className="h-4 w-4 text-cyan-400" />
              <span className="text-sm text-[#CFFAFE]/80 mr-2">{t.difficultyLevel}:</span>
              <div className="flex gap-1">
                {['all', 'easy', 'medium', 'hard'].map(diff => (
                  <button
                    key={diff}
                    onClick={() => setCurrentFilters({ ...currentFilters, difficulty: diff })}
                    className={`px-3 py-1 rounded-full text-xs transition-colors ${
                      currentFilters.difficulty === diff
                        ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white'
                        : 'bg-[#0d1b2a] text-[#CFFAFE]/70 border border-cyan-500/30 hover:bg-cyan-500/10'
                    }`}
                  >
                    {diff === 'all' ? t.all : diff === 'easy' ? t.easy : diff === 'medium' ? t.medium : t.hard}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slider - More compact */}
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Clock className="h-4 w-4 text-cyan-400" />
              <span className="text-sm text-[#CFFAFE]/80">{t.studyTime}:</span>
              <input
                type="range"
                min="0"
                max={maxTime}
                value={currentFilters.time}
                onChange={(e) => setCurrentFilters({ ...currentFilters, time: parseInt(e.target.value) })}
                className="flex-1 h-1 bg-cyan-500/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-500"
              />
              <span className="text-xs text-[#CFFAFE]/60 min-w-[60px] text-right">{currentFilters.time} {t.min}</span>
            </div>

            {/* Slides Per Page */}
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan-400" />
              <span className="text-sm text-[#CFFAFE]/80">{slidesPerPage} {t.slides}/page</span>
              <input
                type="range"
                min="1"
                max="10"
                value={slidesPerPage}
                onChange={(e) => setSlidesPerPage(parseInt(e.target.value))}
                className="w-20 h-1 bg-cyan-500/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-500"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          {/* Left: Content Grid */}
          <div className="flex-1">
            <div className="grid grid-cols-3 gap-3 mb-4">
              {pageData.map((section) => (
                <div
                  key={section.id}
                  className={`bg-[#0d1b2a] border rounded-lg p-3 transition-all ${
                    selectedSections.has(section.id)
                      ? 'border-cyan-500 shadow-lg shadow-cyan-500/20'
                      : 'border-cyan-500/30 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                      {section.number}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="bg-yellow-500/20 text-yellow-300 px-2 py-0.5 rounded-full text-xs">
                        ⭐{section.importance}
                      </span>
                      <button
                        onClick={() => openPreview(section)}
                        className="p-1 hover:bg-cyan-500/10 rounded text-cyan-400"
                      >
                        <Eye className="h-3 w-3" />
                      </button>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelection(section.id);
                        }}
                        className={`w-5 h-5 border-2 rounded flex items-center justify-center cursor-pointer transition-colors ${
                          selectedSections.has(section.id)
                            ? 'bg-cyan-500 border-cyan-500'
                            : 'border-cyan-500/50 hover:border-cyan-500'
                        }`}
                      >
                        {selectedSections.has(section.id) && <span className="text-white text-xs">✓</span>}
                      </div>
                    </div>
                  </div>

                  <h3 className="text-[#CFFAFE] font-semibold text-sm mb-2 line-clamp-2">{section.title}</h3>

                  <div className="flex items-center gap-2 text-xs text-[#CFFAFE]/60 mb-2">
                    <span>⏱️{section.time}m</span>
                    <span>📑{section.slides}</span>
                  </div>

                  <p className="text-xs text-[#CFFAFE]/70 line-clamp-2">{section.description}</p>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center bg-[#0a1628]/60 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-3">
              <Button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                size="sm"
                className="bg-[#0d1b2a] border border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10 disabled:opacity-30"
              >
                ← {t.previous}
              </Button>
              <span className="text-sm text-[#CFFAFE]">
                {t.page} {currentPage} / {totalPages}
              </span>
              <Button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                size="sm"
                className="bg-[#0d1b2a] border border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10 disabled:opacity-30"
              >
                {t.next} →
              </Button>
            </div>
          </div>

          {/* Right: Action Panel */}
          <div className="w-80 bg-[#0a1628]/60 backdrop-blur-sm border border-cyan-500/30 rounded-xl p-4 h-fit">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[#CFFAFE] font-semibold">📋 {t.selectedContent}</span>
              <span className="bg-cyan-500/20 px-3 py-1 rounded-full text-xs text-cyan-300">{selectedSections.size}</span>
            </div>

            <div className="space-y-2 mb-4">
              <Button
                onClick={() => setShowFullPreview(true)}
                disabled={selectedSections.size === 0}
                className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white disabled:opacity-30"
              >
                👁️ {t.slidePreview}
              </Button>
              <Button
                onClick={generatePresentation}
                disabled={selectedSections.size === 0}
                className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white disabled:opacity-30"
              >
                🎬 {t.createPresentation}
              </Button>
              <Button
                onClick={selectAll}
                className="w-full bg-[#0d1b2a] border border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10"
              >
                ✅ {t.selectAll}
              </Button>
              <Button
                onClick={clearSelection}
                className="w-full bg-[#0d1b2a] border border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10"
              >
                🗑️ {t.clearSelection}
              </Button>
            </div>

            {selectedSections.size > 0 && (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {Array.from(selectedSections)
                  .map(id => sectionsData.find(s => s.id === id))
                  .filter((s): s is Section => !!s)
                  .sort((a, b) => {
                    const numA = parseFloat(a.number.replace(/[^\d.]/g, ''));
                    const numB = parseFloat(b.number.replace(/[^\d.]/g, ''));
                    return numA - numB;
                  })
                  .map(section => (
                    <div
                      key={section.id}
                      className="bg-white/5 border border-cyan-500/30 rounded-lg p-2 text-xs"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[#CFFAFE] font-semibold">{section.number}</span>
                        <span className="text-cyan-400">{section.time}m</span>
                      </div>
                      <p className="text-[#CFFAFE]/70 text-xs line-clamp-1 mt-1">{section.title}</p>
                    </div>
                  ))}
              </div>
            )}
            {error && (
              <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-300">
                ❌ {error}
              </div>
            )}
            {success && (
              <div className="mt-4 bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-green-300">
                {success}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section Preview Modal */}
      {showPreview && previewSection && (
        <div className="fixed inset-0 bg-black/80 z-[99999] flex items-center justify-center p-8" onClick={() => setShowPreview(false)}>
          <div className="bg-[#0a1628] border border-cyan-500/30 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">{previewSection.number} {previewSection.title}</h2>
                <p className="text-sm opacity-90 mt-1">{previewSection.chapterTitle}</p>
              </div>
              <button onClick={() => setShowPreview(false)} className="hover:bg-white/20 p-2 rounded-full">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-[#0d1b2a] p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-cyan-400">{previewSection.importance}/10</div>
                  <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.importance}</div>
                </div>
                <div className="bg-[#0d1b2a] p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-cyan-400">{previewSection.time}</div>
                  <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.estimatedTime}</div>
                </div>
                <div className="bg-[#0d1b2a] p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-cyan-400">{previewSection.slides}</div>
                  <div className="text-xs text-[#CFFAFE]/60 mt-1">{t.slidesCount}</div>
                </div>
              </div>

              <div className="bg-[#0d1b2a]/60 p-6 rounded-lg mb-6">
                <h3 className="text-cyan-400 font-semibold mb-3">{t.sectionOverview}</h3>
                <p className="text-[#CFFAFE]/90 leading-relaxed">{previewSection.description}</p>
              </div>

              {previewSection.keyPoints.length > 0 && (
                <div className="bg-[#0d1b2a]/60 p-6 rounded-lg">
                  <h3 className="text-cyan-400 font-semibold mb-4">🎯 {t.keyPoints}</h3>
                  <div className="space-y-3">
                    {previewSection.keyPoints.map((point, idx) => (
                      <div key={idx} className="bg-[#0a1628] p-4 rounded-lg border-l-4 border-cyan-500">
                        <div className="text-cyan-400 text-sm font-semibold mb-2">Point {idx + 1}</div>
                        <p className="text-[#CFFAFE]/90">{point}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      {showFullPreview && (
        <FullPreviewModal
          sections={Array.from(selectedSections)
            .map(id => sectionsData.find(s => s.id === id))
            .filter((s): s is Section => !!s)
            .sort((a, b) => {
              const numA = parseFloat(a.number.replace(/[^\d.]/g, ''));
              const numB = parseFloat(b.number.replace(/[^\d.]/g, ''));
              return numA - numB;
            })}
          documentMetadata={documentMetadata}
          onClose={() => setShowFullPreview(false)}
          t={t}
        />
      )}
    </div>
  );
}

// Full Preview Modal Component
function FullPreviewModal({ sections, documentMetadata, onClose, t }: {
  sections: Section[];
  documentMetadata: DocumentMetadata | null;
  onClose: () => void;
  t: any;
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = sections.reduce((sum, s) => sum + (s.keyPoints.length > 0 ? 2 : 1), 2); // +2 for cover and end

  const slides = [];

  // Cover Slide
  slides.push(
    <div key="cover" className="h-full flex flex-col items-center justify-center p-12 bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
      <h1 className="text-5xl font-bold text-[#CFFAFE] mb-6 text-center bg-gradient-to-r from-cyan-400 to-cyan-600 bg-clip-text text-transparent">{documentMetadata?.title || 'Course Presentation'}</h1>
      {documentMetadata?.subject && <p className="text-2xl text-cyan-300/80 mb-12">{documentMetadata.subject}</p>}
      <div className="grid grid-cols-2 gap-6 mt-8">
        <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-6 rounded-xl text-center">
          <div className="text-4xl font-bold text-cyan-400">{sections.length}</div>
          <div className="text-[#CFFAFE]/70 mt-2">{t.sections}</div>
        </div>
        <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-6 rounded-xl text-center">
          <div className="text-4xl font-bold text-cyan-400">{sections.reduce((sum, s) => sum + s.time, 0)}</div>
          <div className="text-[#CFFAFE]/70 mt-2">{t.estimatedTime}</div>
        </div>
      </div>
    </div>
  );

  // Section Slides
  sections.forEach((section, idx) => {
    // Section title slide
    slides.push(
      <div key={`section-${idx}`} className="h-full p-12 flex flex-col justify-center bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
        <div className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white px-6 py-2 rounded-full inline-block mb-6 self-start shadow-lg shadow-cyan-500/30">
          {section.number}
        </div>
        <h2 className="text-4xl font-bold text-[#CFFAFE] mb-6">{section.title}</h2>
        <p className="text-xl text-[#CFFAFE]/80 mb-8 leading-relaxed">{section.description}</p>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-cyan-400">{section.importance}/10</div>
            <div className="text-[#CFFAFE]/70 text-sm mt-2">{t.importance}</div>
          </div>
          <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-cyan-400">{section.time}m</div>
            <div className="text-[#CFFAFE]/70 text-sm mt-2">{t.estimatedTime}</div>
          </div>
          <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-cyan-400">{section.slides}</div>
            <div className="text-[#CFFAFE]/70 text-sm mt-2">{t.slidesCount}</div>
          </div>
        </div>
      </div>
    );

    // Key points slide
    if (section.keyPoints.length > 0) {
      slides.push(
        <div key={`keypoints-${idx}`} className="h-full p-12 flex flex-col bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
          <h3 className="text-3xl font-bold text-cyan-400 mb-8">🎯 {t.keyPoints} - {section.number}</h3>
          <div className="space-y-4 flex-1 overflow-y-auto">
            {section.keyPoints.map((point, pidx) => (
              <div key={pidx} className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-5 rounded-lg border-l-4 border-cyan-500">
                <div className="text-cyan-400 font-semibold mb-2">Point {pidx + 1}</div>
                <p className="text-lg text-[#CFFAFE]/90">{point}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }
  });

  // End Slide
  slides.push(
    <div key="end" className="h-full flex flex-col items-center justify-center p-12 bg-gradient-to-br from-[#0a1628] via-[#0d1b2a] to-[#0a1628]">
      <h2 className="text-4xl font-bold text-cyan-400 mb-6">🎓 {t.congratulations}</h2>
      <p className="text-xl text-[#CFFAFE]/80 mb-12">{t.completedMaterials}</p>
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-6 rounded-xl text-center">
          <div className="text-4xl font-bold text-cyan-400">{totalSlides}</div>
          <div className="text-[#CFFAFE]/70 mt-2">{t.totalSlides}</div>
        </div>
        <div className="bg-[#0d1b2a]/60 backdrop-blur-sm border border-cyan-500/30 p-6 rounded-xl text-center">
          <div className="text-4xl font-bold text-cyan-400">{sections.length}</div>
          <div className="text-[#CFFAFE]/70 mt-2">{t.sectionsCovered}</div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 p-6 rounded-xl text-center max-w-2xl">
        <p className="text-[#CFFAFE] text-lg">🌟 {t.completedMaterials}</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center p-8" onClick={onClose}>
      <div className="bg-[#0a1628] border border-cyan-500/30 rounded-2xl w-full max-w-6xl aspect-video flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex-1 relative">
          {slides[currentSlide]}
        </div>

        <div className="bg-[#0d1b2a]/90 border-t border-cyan-500/30 p-4 flex items-center justify-between">
          <button
            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
            className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-full disabled:opacity-30 hover:from-cyan-600 hover:to-cyan-700 transition-all"
          >
            ← {t.previous}
          </button>
          <span className="text-[#CFFAFE] font-semibold">{currentSlide + 1} / {slides.length}</span>
          <button
            onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
            disabled={currentSlide === slides.length - 1}
            className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-full disabled:opacity-30 hover:from-cyan-600 hover:to-cyan-700 transition-all"
          >
            {t.next} →
          </button>
        </div>
      </div>
    </div>
  );
}
