import { GoogleGenAI, Type } from '@google/genai';

// ── Constants ──
const API_KEY_STORAGE_KEY = 'eduslide_api_key';
const MODEL_STORAGE_KEY = 'eduslide_selected_model';

export interface ModelInfo {
  id: string;
  name: string;
  description: string;
  isDefault?: boolean;
}

export const AVAILABLE_MODELS: ModelInfo[] = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', description: 'Nhanh, reasoning mạnh (Mặc định)', isDefault: true },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Cân bằng chi phí & hiệu năng' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite', description: 'Nhanh nhất, tiết kiệm nhất' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: 'Chất lượng cao nhất (tốn quota)' },
];

const FALLBACK_ORDER = [
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
];

// ── API Key Management ──
export function getApiKey(): string | null {
  return localStorage.getItem(API_KEY_STORAGE_KEY);
}

export function setApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE_KEY, key);
}

export function removeApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE_KEY);
}

// ── Model Selection ──
export function getSelectedModel(): string {
  return localStorage.getItem(MODEL_STORAGE_KEY) || 'gemini-3-flash-preview';
}

export function setSelectedModel(modelId: string): void {
  localStorage.setItem(MODEL_STORAGE_KEY, modelId);
}

// ── Types ──
export interface SlideContent {
  title: string;
  points: string[];
  type: 'title' | 'content' | 'exercise' | 'summary';
  notes?: string;
}

export interface PresentationOutline {
  title: string;
  subtitle?: string;
  slides: SlideContent[];
}

// ── Helpers ──
function buildFallbackChain(startModel: string): string[] {
  const chain = [startModel];
  for (const model of FALLBACK_ORDER) {
    if (!chain.includes(model)) {
      chain.push(model);
    }
  }
  return chain;
}

function isQuotaError(err: any): boolean {
  const msg = (err?.message || err?.statusText || '').toLowerCase();
  return (
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('429') ||
    msg.includes('resource exhausted') ||
    err?.status === 429
  );
}

// ── Main Generation ──
export async function generateOutline(text: string): Promise<PresentationOutline> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Chưa nhập API Key. Vui lòng nhập API Key trong phần Settings.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const selectedModel = getSelectedModel();
  const fallbackChain = buildFallbackChain(selectedModel);

  const prompt = `
Bạn là một chuyên gia thiết kế bài giảng PowerPoint chuyên nghiệp.
Nhiệm vụ của bạn là đọc nội dung giáo án sau đây và tạo ra một dàn ý bài giảng (outline) chi tiết, logic, hấp dẫn để trình chiếu.

Yêu cầu:
1. Trích xuất tiêu đề bài học và các thông tin phụ (môn học, lớp, giáo viên nếu có).
2. Tạo các slide theo cấu trúc hợp lý:
   - Slide 1: Tiêu đề bài học.
   - Slide 2: Mục tiêu bài học.
   - Các slide tiếp theo: Nội dung chính, định nghĩa, ví dụ, bài tập.
   - Slide cuối: Củng cố, bài tập về nhà.
3. Nội dung mỗi slide phải ngắn gọn, súc tích, dùng gạch đầu dòng (bullet points). Không viết đoạn văn dài.
4. Đối với các công thức toán học, hãy giữ nguyên định dạng LaTeX (ví dụ: $\\vec{AB}$, $|\\vec{a}|$) hoặc viết dưới dạng Unicode dễ đọc.
5. Phân loại từng slide (title, content, exercise, summary) để dễ dàng định dạng sau này.

Nội dung giáo án:
---
${text.substring(0, 30000)}
---

Hãy trả về kết quả dưới dạng JSON theo đúng cấu trúc yêu cầu.
`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'Tiêu đề chính của bài giảng' },
      subtitle: { type: Type.STRING, description: 'Phụ đề (môn học, lớp...)' },
      slides: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Tiêu đề của slide' },
            points: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Các ý chính trong slide (gạch đầu dòng)',
            },
            type: {
              type: Type.STRING,
              enum: ['title', 'content', 'exercise', 'summary'],
              description: 'Loại slide',
            },
            notes: { type: Type.STRING, description: 'Ghi chú cho người thuyết trình (nếu có)' },
          },
          required: ['title', 'points', 'type'],
        },
      },
    },
    required: ['title', 'slides'],
  };

  let lastError: any = null;

  for (const modelId of fallbackChain) {
    try {
      const response = await ai.models.generateContent({
        model: modelId,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const jsonStr = response.text?.trim();
      if (!jsonStr) {
        throw new Error('AI không trả về nội dung. Vui lòng thử lại.');
      }

      return JSON.parse(jsonStr) as PresentationOutline;
    } catch (err: any) {
      lastError = err;
      console.warn(`Model ${modelId} failed:`, err.message);

      if (isQuotaError(err) && modelId === fallbackChain[fallbackChain.length - 1]) {
        throw new Error(
          'API Key đã hết quota cho tất cả các model. ' +
          'Vui lòng lấy API key từ Gmail khác tại https://aistudio.google.com/api-keys và dán vào Settings, hoặc chờ đến ngày mai để dùng tiếp.'
        );
      }

      // If not quota error and not a recoverable error, don't retry
      if (!isQuotaError(err) && !isRetryableError(err)) {
        throw err;
      }

      // Continue to next model in fallback chain
    }
  }

  // All models failed
  throw lastError || new Error('Không thể tạo outline. Vui lòng thử lại sau.');
}

function isRetryableError(err: any): boolean {
  const msg = (err?.message || '').toLowerCase();
  return (
    isQuotaError(err) ||
    msg.includes('500') ||
    msg.includes('503') ||
    msg.includes('overloaded') ||
    msg.includes('unavailable') ||
    msg.includes('internal') ||
    err?.status === 500 ||
    err?.status === 503
  );
}
