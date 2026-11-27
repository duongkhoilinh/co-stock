import type { LocationKind } from '../types/inventory';
import { dataUrlBase64, dataUrlMime } from './image';

export interface ItemDetectionResult {
  identified: boolean;
  name: string;
  category: string;
  tags: string[];
  locationKindHint?: LocationKind;
  confidence: number;
  message?: string;
}

const SYSTEM_PROMPT = `Bạn là trợ lý nhận diện dụng cụ / thiết bị gia đình, nhà kho, sân vườn cho app quản lý kho Việt Nam.
Phân tích ảnh và trả về ĐÚNG một JSON (không markdown) với schema:
{
  "identified": boolean,
  "name": string,
  "category": string,
  "tags": string[],
  "locationKindHint": "warehouse" | "room" | "garden",
  "confidence": number,
  "message": string
}
Quy tắc:
- name: tên tiếng Việt ngắn gọn (vd: "Máy khoan pin Bosch").
- category: danh mục tiếng Việt (vd: "Dụng cụ điện", "Đồ nhà bếp").
- tags: 2-5 tag ngắn, không dấu #.
- locationKindHint: nơi hợp lý nhất.
- confidence: 0..1.
- identified=false nếu không chắc là dụng cụ/thiết bị hoặc không nhận ra (confidence < 0.45).
- message: giải thích ngắn tiếng Việt.`;

function getApiConfig() {
  const apiKey = (import.meta.env.VITE_OPENAI_API_KEY as string | undefined)?.trim();
  const baseUrl = (
    (import.meta.env.VITE_OPENAI_BASE_URL as string | undefined)?.trim() ||
    'https://api.openai.com/v1'
  ).replace(/\/$/, '');
  const model =
    (import.meta.env.VITE_OPENAI_VISION_MODEL as string | undefined)?.trim() || 'gpt-4o-mini';
  return { apiKey, baseUrl, model };
}

export function isAiDetectConfigured() {
  return Boolean(getApiConfig().apiKey);
}

function parseDetectionJson(raw: string): ItemDetectionResult {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned) as Partial<ItemDetectionResult>;
  const confidence = Math.max(0, Math.min(1, Number(parsed.confidence) || 0));
  const identified = Boolean(parsed.identified) && confidence >= 0.45 && Boolean(parsed.name?.trim());
  const hint = parsed.locationKindHint;
  const locationKindHint =
    hint === 'warehouse' || hint === 'room' || hint === 'garden' ? hint : undefined;

  return {
    identified,
    name: (parsed.name ?? '').trim(),
    category: (parsed.category ?? '').trim(),
    tags: Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
      : [],
    locationKindHint,
    confidence,
    message: (parsed.message ?? '').trim() || undefined,
  };
}

/** Call vision model to identify household tool/equipment from a photo. */
export async function detectItemFromPhoto(photoDataUrl: string): Promise<ItemDetectionResult> {
  const { apiKey, baseUrl, model } = getApiConfig();
  if (!apiKey) {
    return {
      identified: false,
      name: '',
      category: '',
      tags: [],
      confidence: 0,
      message:
        'Chưa cấu hình VITE_OPENAI_API_KEY — hãy nhập tên / danh mục / tag thủ công, hoặc thêm key vào file .env.',
    };
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Đây là ảnh thiết bị/dụng cụ cần thêm vào kho. Hãy nhận diện.',
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${dataUrlMime(photoDataUrl)};base64,${dataUrlBase64(photoDataUrl)}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      detail
        ? `AI lỗi (${response.status}): ${detail.slice(0, 180)}`
        : `AI lỗi HTTP ${response.status}`,
    );
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('AI không trả về kết quả.');
  }

  return parseDetectionJson(content);
}
