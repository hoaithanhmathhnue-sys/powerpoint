import React from 'react';
import { Zap, Cpu, Sparkles, Crown } from 'lucide-react';
import { cn } from '../lib/utils';
import { AVAILABLE_MODELS, type ModelInfo } from '../lib/ai';

interface ModelSelectorProps {
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
}

const MODEL_ICONS: Record<string, React.ReactNode> = {
  'gemini-3-flash-preview': <Sparkles className="w-5 h-5" />,
  'gemini-2.5-flash': <Zap className="w-5 h-5" />,
  'gemini-2.5-flash-lite': <Cpu className="w-5 h-5" />,
  'gemini-2.5-pro': <Crown className="w-5 h-5" />,
};

export function ModelSelector({ selectedModel, onSelectModel }: ModelSelectorProps) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-slate-700">Chọn Model AI</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {AVAILABLE_MODELS.map((model) => {
          const isActive = selectedModel === model.id;
          return (
            <button
              key={model.id}
              onClick={() => onSelectModel(model.id)}
              className={cn(
                'flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all',
                isActive
                  ? 'border-blue-500 bg-blue-50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              )}
            >
              <div className={cn(
                'p-1.5 rounded-lg shrink-0 mt-0.5',
                isActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
              )}>
                {MODEL_ICONS[model.id] || <Cpu className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn('text-sm font-semibold', isActive ? 'text-blue-700' : 'text-slate-800')}>
                    {model.name}
                  </span>
                  {model.isDefault && (
                    <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{model.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
