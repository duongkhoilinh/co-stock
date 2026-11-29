import type { PlantKind } from '../types/garden';
import { dataUrlBase64, dataUrlMime } from './image';
import { isAiDetectConfigured } from './detectItem';

export interface PlantDetectionResult {
  identified: boolean;
  name: string;
  kind: PlantKind;
  careTip: string;
  spotHint: string;
  confidence: number;
  message?: string;
}

const PLANT_KINDS = new Set<PlantKind>(['flower', 'tree', 'herb', 'lawn', 'other']);

const SYSTEM_PROMPT = `Bạn là trợ lý nhận diện cây / hoa / rau trong sân vườn Việt Nam cho app chăm vườn.
Phân tích ảnh và trả về ĐÚNG một JSON (không markdown) với schema:
{
  "identified": boolean,
  "name": string,
  "kind": "flower" | "tree" | "herb" | "lawn" | "other",
  "careTip": string,
  "spotHint": string,
  "confidence": number,
  "message": string
}
Quy tắc:
- name: tên tiếng Việt ngắn gọn (vd: "Hồng tỉ muội", "Mai vàng", "Húng quế").
- kind: flower=hoa, tree=cây/bụi lớn, herb=rau/thảo mộc, lawn=thảm cỏ, other=không rõ.
- careTip: 1–2 câu mẹo chăm sóc thực tế (tưới, ánh sáng, đất…). Có thể để "" nếu không chắc.
- spotHint: gợi ý vị trí trồng ngắn (vd: "Chỗ nắng sáng", "Bóng râm nhẹ"). Có thể "".
- confidence: 0..1.
- identified=false nếu không chắc là cây/hoa/rau hoặc không nhận ra (confidence < 0.45).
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

function parseKind(raw: unknown): PlantKind {
  const value = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (PLANT_KINDS.has(value as PlantKind)) return value as PlantKind;
  if (value.includes('hoa') || value === 'flower') return 'flower';
  if (value.includes('cây') || value === 'tree') return 'tree';
  if (value.includes('rau') || value.includes('thảo') || value === 'herb') return 'herb';
  if (value.includes('cỏ') || value === 'lawn') return 'lawn';
  return 'other';
}

function parseDetectionJson(raw: string): PlantDetectionResult {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned) as Partial<PlantDetectionResult>;
  const confidence = Math.max(0, Math.min(1, Number(parsed.confidence) || 0));
  const name = (parsed.name ?? '').trim();
  const identified = Boolean(parsed.identified) && confidence >= 0.45 && Boolean(name);

  return {
    identified,
    name,
    kind: parseKind(parsed.kind),
    careTip: (parsed.careTip ?? '').trim(),
    spotHint: (parsed.spotHint ?? '').trim(),
    confidence,
    message: (parsed.message ?? '').trim() || undefined,
  };
}

/** Call vision model to identify a plant/flower from a photo. */
export async function detectPlantFromPhoto(photoDataUrl: string): Promise<PlantDetectionResult> {
  const { apiKey, baseUrl, model } = getApiConfig();
  if (!apiKey) {
    return {
      identified: false,
      name: '',
      kind: 'other',
      careTip: '',
      spotHint: '',
      confidence: 0,
      message:
        'Chưa cấu hình VITE_OPENAI_API_KEY — hãy nhập tên / loại thủ công, hoặc thêm key vào file .env.',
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
              text: 'Đây là ảnh cây / hoa / rau cần thêm vào vườn. Hãy nhận diện.',
            },
            {
              type: 'image_url',
              image_url: {
                url: /^https?:\/\//i.test(photoDataUrl)
                  ? photoDataUrl
                  : `data:${dataUrlMime(photoDataUrl)};base64,${dataUrlBase64(photoDataUrl)}`,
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

export { isAiDetectConfigured };
