import { useEffect, useState } from 'react';
import { Button } from 'framework7-react';

export type DetectionFieldKey = 'name' | 'category' | 'location';

export interface DetectionProposal {
  key: DetectionFieldKey;
  label: string;
  current: string;
  proposed: string;
}

interface Props {
  open: boolean;
  confidence: number;
  proposals: DetectionProposal[];
  onCancel: () => void;
  onApply: (accepted: DetectionFieldKey[]) => void;
}

export function DetectionReviewModal({
  open,
  confidence,
  proposals,
  onCancel,
  onApply,
}: Props) {
  const [selected, setSelected] = useState<Record<DetectionFieldKey, boolean>>({
    name: true,
    category: true,
    location: true,
  });

  useEffect(() => {
    if (!open) return;
    const next: Record<DetectionFieldKey, boolean> = {
      name: false,
      category: false,
      location: false,
    };
    for (const p of proposals) {
      next[p.key] = true;
    }
    setSelected(next);
  }, [open, proposals]);

  if (!open || proposals.length === 0) return null;

  const accepted = proposals.filter((p) => selected[p.key]).map((p) => p.key);

  return (
    <div className="ql-detect-modal" role="dialog" aria-modal="true" aria-labelledby="ql-detect-title">
      <button type="button" className="ql-detect-modal__backdrop" aria-label="Đóng" onClick={onCancel} />
      <div className="ql-detect-modal__sheet">
        <header className="ql-detect-modal__head">
          <p className="ql-detect-modal__kicker">AI nhận diện</p>
          <h2 id="ql-detect-title" className="ql-detect-modal__title">
            Chọn thông tin cần cập nhật
          </h2>
          <p className="ql-detect-modal__hint">
            Độ tin cậy ~{Math.round(confidence * 100)}%. Chỉ các mục bạn bật mới được đổi.
          </p>
        </header>

        <ul className="ql-detect-modal__list">
          {proposals.map((proposal) => {
            const on = selected[proposal.key];
            return (
              <li key={proposal.key}>
                <button
                  type="button"
                  className={`ql-detect-modal__row${on ? ' is-on' : ''}`}
                  onClick={() =>
                    setSelected((prev) => ({ ...prev, [proposal.key]: !prev[proposal.key] }))
                  }
                  aria-pressed={on}
                >
                  <span className="ql-detect-modal__check" aria-hidden>
                    {on ? '✓' : ''}
                  </span>
                  <span className="ql-detect-modal__copy">
                    <strong>{proposal.label}</strong>
                    <span className="ql-detect-modal__diff">
                      <span className="ql-detect-modal__old">{proposal.current || '—'}</span>
                      <span aria-hidden> → </span>
                      <span className="ql-detect-modal__new">{proposal.proposed}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="ql-detect-modal__actions">
          <Button large round outline onClick={onCancel}>
            Giữ nguyên
          </Button>
          <Button
            large
            round
            fill
            disabled={accepted.length === 0}
            onClick={() => onApply(accepted)}
          >
            Cập nhật{accepted.length ? ` (${accepted.length})` : ''}
          </Button>
        </div>
      </div>
    </div>
  );
}
