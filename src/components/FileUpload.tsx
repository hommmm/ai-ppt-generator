'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/language-context';
import { translations } from '@/lib/i18n';

interface FileUploadProps {
  onUploadComplete?: (fileId: string) => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const t = translations[language];

  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const acceptedTypes = [
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'application/vnd.ms-powerpoint', // .ppt
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/msword', // .doc
    'application/pdf', // .pdf
  ];

  const acceptedExtensions = ['.pptx', '.ppt', '.docx', '.doc', '.pdf'];

  const isValidFile = (file: File) => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    return acceptedTypes.includes(file.type) || acceptedExtensions.includes(fileExtension);
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (isValidFile(file)) {
        handleFileUpload(file);
      } else {
        setUploadStatus('error');
        setErrorMessage(language === 'zh' ? '不支持的文件格式' : language === 'ja' ? 'サポートされていないファイル形式' : 'Unsupported file format');
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (isValidFile(file)) {
        handleFileUpload(file);
      } else {
        setUploadStatus('error');
        setErrorMessage(language === 'zh' ? '不支持的文件格式' : language === 'ja' ? 'サポートされていないファイル形式' : 'Unsupported file format');
      }
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setUploading(true);
    setUploadStatus('idle');
    setUploadProgress(0);

    // Simulate file upload with progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Simulate processing time
    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      setUploading(false);
      setUploadStatus('success');

      // Navigate to new editor after 1 second
      setTimeout(() => {
        if (onUploadComplete) {
          onUploadComplete('new');
        } else {
          router.push('/editor');
        }
      }, 1000);
    }, 2000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-12 transition-all duration-300 ${
          isDragging
            ? 'border-cyan-500 bg-cyan-500/10 scale-105'
            : 'border-cyan-500/30 bg-[#0d1b2a]/60 hover:border-cyan-500/50'
        }`}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept={acceptedExtensions.join(',')}
          onChange={handleFileSelect}
        />

        {!uploadedFile ? (
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className={`p-4 rounded-2xl transition-all ${
                isDragging ? 'bg-cyan-500/30' : 'bg-cyan-500/20'
              }`}>
                <Upload className={`h-12 w-12 transition-all ${
                  isDragging ? 'text-cyan-400 scale-110' : 'text-cyan-400'
                }`} />
              </div>
            </div>

            <h3 className="text-xl font-bold text-[#CFFAFE] mb-2">
              {language === 'zh' ? '拖拽文件到这里' : language === 'ja' ? 'ファイルをここにドラッグ' : 'Drag and drop your file here'}
            </h3>
            <p className="text-[#CFFAFE]/70 mb-6">
              {language === 'zh' ? '或' : language === 'ja' ? 'または' : 'or'}
            </p>

            <label htmlFor="file-upload">
              <Button
                type="button"
                className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold cursor-pointer"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                {t.selectFileButton}
              </Button>
            </label>

            <div className="mt-8 text-sm text-[#CFFAFE]/60">
              <p className="mb-2">{t.supportedFormats}:</p>
              <div className="flex flex-wrap justify-center gap-2">
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                  {t.powerpoint}
                </span>
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                  {t.wordDoc}
                </span>
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                  {t.pdfs}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 bg-[#0a1628]/60 rounded-lg border border-cyan-500/30">
              <FileText className="h-10 w-10 text-cyan-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-[#CFFAFE] truncate">{uploadedFile.name}</h4>
                <p className="text-sm text-[#CFFAFE]/60">{formatFileSize(uploadedFile.size)}</p>
              </div>
              {uploadStatus === 'success' && (
                <CheckCircle className="h-6 w-6 text-green-400 shrink-0" />
              )}
              {uploadStatus === 'error' && (
                <XCircle className="h-6 w-6 text-red-400 shrink-0" />
              )}
            </div>

            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-[#CFFAFE]/70">
                  <span>{language === 'zh' ? '上传中...' : language === 'ja' ? 'アップロード中...' : 'Uploading...'}</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-[#0a1628] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {uploadStatus === 'success' && (
              <div className="text-center text-green-400 font-semibold">
                {language === 'zh' ? '✓ 上传成功！正在跳转...' : language === 'ja' ? '✓ アップロード成功！移動中...' : '✓ Upload successful! Redirecting...'}
              </div>
            )}

            {uploadStatus === 'error' && (
              <div className="text-center">
                <p className="text-red-400 font-semibold mb-2">✗ {errorMessage}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-cyan-500/30 text-[#CFFAFE] hover:bg-cyan-500/10"
                  onClick={() => {
                    setUploadedFile(null);
                    setUploadStatus('idle');
                    setErrorMessage('');
                  }}
                >
                  {language === 'zh' ? '重试' : language === 'ja' ? '再試行' : 'Try Again'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
