import { useRef, useState } from 'react';
import { Button, Icon, f7 } from 'framework7-react';
import { compressImageFile } from '../utils/image';
import {
  detectItemFromPhoto,
  isAiDetectConfigured,
  type ItemDetectionResult,
} from '../utils/detectItem';

interface PhotoCaptureProps {
  photoDataUrl?: string;
  onPhotoChange: (dataUrl: string | undefined) => void;
  onDetected: (result: ItemDetectionResult) => void;
}

export function PhotoCapture({ photoDataUrl, onPhotoChange, onDetected }: PhotoCaptureProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [detecting, setDetecting] = useState(false);
  const [status, setStatus] = useState<string>('');

  const runDetect = async (dataUrl: string) => {
    setDetecting(true);
    setStatus('Đang nhận diện bằng AI...');
    try {
      const result = await detectItemFromPhoto(dataUrl);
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
        setStatus(
          result.message ||
            'Không xác định được rõ — hãy nhập tên, danh mục và tag thủ công.',
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nhận diện thất bại.';
      setStatus(message);
      onDetected({
        identified: false,
        name: '',
        category: '',
        tags: [],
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
        <h2 className="ql-photo__title">Ảnh thiết bị</h2>
        <p className="ql-photo__hint">
          Chụp hoặc chọn ảnh — AI điền tên, danh mục, tag nếu nhận ra.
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
          <img src={photoDataUrl} alt="Ảnh thiết bị" className="ql-photo__preview" />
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
