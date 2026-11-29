import { useRef, useState } from 'react';
import { Button, Icon, f7 } from 'framework7-react';
import { compressImageFile } from '../utils/image';
import { detectItemFromPhoto, isAiDetectConfigured } from '../utils/detectItem';

export interface PhotoDetectResult {
  identified: boolean;
  name: string;
  confidence: number;
  message?: string;
}

interface PhotoCaptureProps {
  photoDataUrl?: string;
  onPhotoChange: (dataUrl: string | undefined) => void;
  onDetected: (result: PhotoDetectResult) => void;
  /** Defaults to item/equipment detection. */
  detect?: (dataUrl: string) => Promise<PhotoDetectResult>;
  title?: string;
  hint?: string;
  alt?: string;
  failHint?: string;
}

export function PhotoCapture({
  photoDataUrl,
  onPhotoChange,
  onDetected,
  detect = detectItemFromPhoto as (dataUrl: string) => Promise<PhotoDetectResult>,
  title = 'Ảnh thiết bị',
  hint = 'Chụp hoặc chọn ảnh để AI gợi ý tên và danh mục.',
  alt = 'Ảnh thiết bị',
  failHint = 'Không xác định được rõ — hãy nhập tên và danh mục thủ công.',
}: PhotoCaptureProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [detecting, setDetecting] = useState(false);
  const [status, setStatus] = useState<string>('');

  const runDetect = async (dataUrl: string) => {
    setDetecting(true);
    setStatus('Đang nhận diện bằng AI...');
    try {
      const result = await detect(dataUrl);
      onDetected(result);
      if (result.identified) {
        setStatus(
          `Đã nhận diện (${Math.round(result.confidence * 100)}%): ${result.name}. Bạn có thể sửa lại nếu cần.`,
        );
        f7.toast.show({
          text: `AI: ${result.name}`,
          position: 'center',
          closeTimeout: 2200,
        });
      } else {
        setStatus(result.message || failHint);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nhận diện thất bại.';
      setStatus(message);
      onDetected({
        identified: false,
        name: '',
        confidence: 0,
        message,
      });
    } finally {
      setDetecting(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      f7.dialog.alert('Chỉ nhận file ảnh.');
      return;
    }
    try {
      const dataUrl = await compressImageFile(file);
      onPhotoChange(dataUrl);
      await runDetect(dataUrl);
    } catch {
      f7.dialog.alert('Không đọc được ảnh. Thử ảnh khác.');
    }
  };

  return (
    <section className="ql-photo">
      <div className="ql-photo__head">
        <h2 className="ql-photo__title">{title}</h2>
        <p className="ql-photo__hint">
          {hint}
          {!isAiDetectConfigured() ? (
            <>
              {' '}
              <strong>Chưa có API key</strong> (thêm <code>VITE_OPENAI_API_KEY</code> trong{' '}
              <code>.env</code>).
            </>
          ) : null}
        </p>
      </div>

      {photoDataUrl ? (
        <div className="ql-photo__preview-wrap">
          <img src={photoDataUrl} alt={alt} className="ql-photo__preview" />
        </div>
      ) : (
        <div className="ql-photo__empty">
          <Icon f7="camera" />
          <span>Chưa có ảnh</span>
        </div>
      )}

      <div className="ql-photo__actions">
        <Button
          outline
          round
          disabled={detecting}
          onClick={() => cameraRef.current?.click()}
        >
          <Icon f7="camera" />
          &nbsp;Chụp
        </Button>
        <Button
          outline
          round
          disabled={detecting}
          onClick={() => galleryRef.current?.click()}
        >
          <Icon f7="photo" />
          &nbsp;Thư viện
        </Button>
        {photoDataUrl ? (
          <>
            <Button
              outline
              round
              disabled={detecting}
              onClick={() => runDetect(photoDataUrl)}
            >
              <Icon f7="sparkles" />
              &nbsp;Nhận diện lại
            </Button>
            <Button
              outline
              round
              disabled={detecting}
              onClick={() => {
                onPhotoChange(undefined);
                setStatus('');
              }}
            >
              Xóa ảnh
            </Button>
          </>
        ) : null}
      </div>

      {status ? (
        <p className={`ql-photo__status${detecting ? ' ql-photo__status--busy' : ''}`}>{status}</p>
      ) : null}

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </section>
  );
}
