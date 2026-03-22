import React, { useState } from 'react';
import { KeyRound, ExternalLink, X } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSave: (key: string) => void;
  onClose?: () => void;
  canClose?: boolean;
}

export function ApiKeyModal({ isOpen, onSave, onClose, canClose = false }: ApiKeyModalProps) {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = key.trim();
    if (!trimmed) {
      setError('Vui lòng nhập API Key.');
      return;
    }
    if (trimmed.length < 10) {
      setError('API Key không hợp lệ.');
      return;
    }
    setError('');
    onSave(trimmed);
    setKey('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 sm:p-8 relative">
        {canClose && onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-100 p-2.5 rounded-xl">
            <KeyRound className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Nhập API Key</h2>
            <p className="text-sm text-slate-500">Gemini API Key để sử dụng app</p>
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="api-key-input" className="block text-sm font-medium text-slate-700 mb-2">
            API Key
          </label>
          <input
            id="api-key-input"
            type="password"
            value={key}
            onChange={(e) => { setKey(e.target.value); setError(''); }}
            onKeyDown={handleKeyDown}
            placeholder="Dán API Key của bạn vào đây..."
            className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            autoFocus
          />
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>

        <a
          href="https://aistudio.google.com/api-keys"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium mb-6 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          Lấy API Key miễn phí tại Google AI Studio
        </a>

        <button
          onClick={handleSave}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition-all active:scale-[0.98]"
        >
          Lưu API Key
        </button>

        <p className="mt-4 text-xs text-slate-400 text-center">
          API Key được lưu trên trình duyệt của bạn, không gửi đến server nào khác ngoài Google AI.
        </p>
      </div>
    </div>
  );
}
