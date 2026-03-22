import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { ProcessingSteps, Step, StepStatus } from './components/ProcessingSteps';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ModelSelector } from './components/ModelSelector';
import { parseFile } from './lib/parser';
import { generateOutline, PresentationOutline, getApiKey, setApiKey, getSelectedModel, setSelectedModel } from './lib/ai';
import { generatePptx } from './lib/pptx';
import { Presentation, Download, RefreshCw, AlertCircle, FileText, Settings, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INITIAL_STEPS: Step[] = [
  { id: 'parse', title: 'Đọc file', description: 'Trích xuất nội dung từ giáo án', status: 'idle' },
  { id: 'ai', title: 'Phân tích AI', description: 'Tạo cấu trúc slide thông minh', status: 'idle' },
  { id: 'pptx', title: 'Tạo PowerPoint', description: 'Thiết kế và xuất file PPTX', status: 'idle' },
];

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [steps, setSteps] = useState<Step[]>(INITIAL_STEPS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outline, setOutline] = useState<PresentationOutline | null>(null);

  // API Key & Model state
  const [hasApiKey, setHasApiKey] = useState(() => !!getApiKey());
  const [showApiKeyModal, setShowApiKeyModal] = useState(() => !getApiKey());
  const [selectedModel, setSelectedModelState] = useState(() => getSelectedModel());
  const [showSettings, setShowSettings] = useState(false);

  const updateStepStatus = (id: string, status: StepStatus) => {
    setSteps((prev) => prev.map((step) => (step.id === id ? { ...step, status } : step)));
  };

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    setHasApiKey(true);
    setShowApiKeyModal(false);
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    setSelectedModelState(modelId);
  };

  const handleFileSelect = async (selectedFile: File) => {
    if (!hasApiKey) {
      setShowApiKeyModal(true);
      return;
    }

    setFile(selectedFile);
    setIsProcessing(true);
    setError(null);
    setOutline(null);
    setSteps(INITIAL_STEPS);

    try {
      // Step 1: Parse File
      updateStepStatus('parse', 'loading');
      const textContent = await parseFile(selectedFile);
      if (!textContent || textContent.trim().length === 0) {
        throw new Error('Không tìm thấy nội dung văn bản trong file.');
      }
      updateStepStatus('parse', 'success');

      // Step 2: AI Analysis (with fallback)
      updateStepStatus('ai', 'loading');
      const generatedOutline = await generateOutline(textContent);
      setOutline(generatedOutline);
      updateStepStatus('ai', 'success');

      // Step 3: Generate PPTX
      updateStepStatus('pptx', 'loading');
      await generatePptx(generatedOutline);
      updateStepStatus('pptx', 'success');

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Đã xảy ra lỗi trong quá trình xử lý.');

      // Mark current loading step as error
      setSteps((prev) => prev.map((step) => (step.status === 'loading' ? { ...step, status: 'error' } : step)));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setSteps(INITIAL_STEPS);
    setError(null);
    setOutline(null);
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={showApiKeyModal}
        onSave={handleSaveApiKey}
        onClose={() => setShowApiKeyModal(false)}
        canClose={hasApiKey}
      />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Presentation className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">EduSlide AI</h1>
          </div>

          <div className="flex items-center gap-3">
            {!hasApiKey && (
              <span className="text-sm font-medium text-red-500 hidden sm:block">
                Lấy API key để sử dụng app
              </span>
            )}
            <button
              onClick={() => {
                if (hasApiKey) {
                  setShowSettings(!showSettings);
                } else {
                  setShowApiKeyModal(true);
                }
              }}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-all"
            >
              {hasApiKey ? (
                <>
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Settings</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-red-500" />
                  <span className="text-red-500">API Key</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && hasApiKey && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-8"
            >
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">Cài đặt</h3>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="text-sm text-slate-500 hover:text-slate-700 font-medium"
                  >
                    Đóng
                  </button>
                </div>

                {/* Model Selector */}
                <ModelSelector selectedModel={selectedModel} onSelectModel={handleSelectModel} />

                {/* API Key Section */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700">API Key</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Key hiện tại: ••••••••{getApiKey()?.slice(-6)}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowApiKeyModal(true)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-all"
                    >
                      Đổi Key
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-4">
            Tạo Slide Bài Giảng Trong Tích Tắc
          </h2>
          <p className="text-lg text-slate-600">
            Tải lên giáo án Word hoặc PDF của bạn, AI sẽ tự động phân tích và thiết kế file PowerPoint chuyên nghiệp, sẵn sàng để giảng dạy.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Upload & Status */}
          <div className="lg:col-span-5 space-y-6">
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">1</span>
                      Tải lên giáo án
                    </h3>
                    <FileUpload onFileSelect={handleFileSelect} isLoading={isProcessing} />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="status"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">2</span>
                        Tiến trình xử lý
                      </h3>
                      {!isProcessing && (
                        <button
                          onClick={handleReset}
                          className="text-sm flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors px-3 py-1.5 rounded-full hover:bg-slate-100 font-medium"
                        >
                          <RefreshCw className="w-4 h-4" /> Làm lại
                        </button>
                      )}
                    </div>

                    <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <FileText className="w-5 h-5 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>

                    <ProcessingSteps steps={steps} />

                    {error && (
                      <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-800">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div className="text-sm font-medium">{error}</div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-7">
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200 min-h-[500px] flex flex-col">
              <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold">3</span>
                Xem trước nội dung
              </h3>

              {outline ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex-1 flex flex-col"
                >
                  <div className="flex-1 overflow-y-auto pr-2 space-y-6 max-h-[600px] custom-scrollbar">
                    {/* Title Slide Preview */}
                    <div className="aspect-[16/9] bg-gradient-to-br from-slate-900 to-blue-900 rounded-2xl p-8 flex flex-col items-center justify-center text-center text-white shadow-md relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
                      <h4 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">{outline.title}</h4>
                      {outline.subtitle && <p className="text-blue-200 text-lg sm:text-xl">{outline.subtitle}</p>}
                    </div>

                    {/* Content Slides Preview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {outline.slides.map((slide, idx) => (
                        <div key={idx} className="aspect-[16/9] bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col relative overflow-hidden hover:border-blue-300 transition-colors">
                          <div className="absolute top-0 left-0 w-full h-1 bg-slate-800"></div>
                          <h5 className="font-bold text-slate-800 text-sm sm:text-base mb-3 line-clamp-2">{slide.title}</h5>
                          <ul className="space-y-1.5 flex-1 overflow-hidden">
                            {slide.points.slice(0, 4).map((point, pIdx) => (
                              <li key={pIdx} className="text-xs sm:text-sm text-slate-600 flex items-start gap-2">
                                <span className="text-blue-500 mt-0.5">•</span>
                                <span className="line-clamp-2">{point}</span>
                              </li>
                            ))}
                            {slide.points.length > 4 && (
                              <li className="text-xs text-slate-400 italic mt-2">+ {slide.points.length - 4} ý nữa...</li>
                            )}
                          </ul>
                          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            <span>{slide.type}</span>
                            <span>{idx + 2}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-slate-500 font-medium">
                      Đã tạo thành công <span className="text-slate-900 font-bold">{outline.slides.length + 1}</span> slide.
                    </p>
                    <button
                      onClick={() => generatePptx(outline)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-sm hover:shadow-md active:scale-95"
                    >
                      <Download className="w-5 h-5" />
                      Tải xuống PPTX
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                    <Presentation className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-center max-w-xs">
                    {isProcessing
                      ? "AI đang phân tích và thiết kế slide. Vui lòng đợi trong giây lát..."
                      : "Tải lên giáo án để xem trước cấu trúc slide tại đây."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
