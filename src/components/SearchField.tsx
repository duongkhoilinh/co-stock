import { Icon, f7 } from 'framework7-react';
import { useSpeechToText } from '../hooks/useSpeechToText';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Tìm kiếm…',
  ariaLabel = 'Tìm kiếm',
}: SearchFieldProps) {
  const { supported, listening, toggle } = useSpeechToText({
    lang: 'vi-VN',
    onResult: onChange,
    onError: (message) => {
      f7.toast.show({ text: message, position: 'center', closeTimeout: 2200 });
    },
  });

  return (
    <div className={`ql-search-field${listening ? ' is-listening' : ''}`}>
      <Icon f7="search" aria-hidden />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={listening ? 'Đang nghe…' : placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
      />
      {value ? (
        <button
          type="button"
          className="ql-search-field__clear"
          onClick={() => onChange('')}
          aria-label="Xóa tìm kiếm"
        >
          <Icon f7="xmark_circle_fill" />
        </button>
      ) : null}
      {supported ? (
        <button
          type="button"
          className={`ql-search-field__mic${listening ? ' is-on' : ''}`}
          onClick={toggle}
          aria-label={listening ? 'Dừng nghe' : 'Nói để tìm'}
          aria-pressed={listening}
        >
          <Icon f7={listening ? 'stop_fill' : 'mic_fill'} />
        </button>
      ) : null}
    </div>
  );
}
