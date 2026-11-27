import { f7, Icon } from 'framework7-react';

export interface FormSelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  label: string;
  value: string;
  options: FormSelectOption[];
  onChange: (value: string) => void;
  /** Cho phép nhập free text (vd: tạo danh mục / vị trí nhanh). */
  allowCustom?: boolean;
  customButtonText?: string;
  customPromptTitle?: string;
  customPromptPlaceholder?: string;
  /** Nếu set, gọi thay vì onChange khi user nhập custom. */
  onCustom?: (text: string) => void;
  emptyText?: string;
}

/** Bordered field that opens a clean F7 action sheet instead of native select. */
export function FormSelect({
  label,
  value,
  options,
  onChange,
  allowCustom = false,
  customButtonText = 'Nhập mới…',
  customPromptTitle = 'Nhập giá trị mới',
  customPromptPlaceholder = '',
  onCustom,
  emptyText = 'Chưa chọn',
}: FormSelectProps) {
  const current = options.find((opt) => opt.value === value)?.label || value || emptyText;

  const askCustom = () => {
    f7.dialog.prompt(
      customPromptPlaceholder || 'Nhập tên mới',
      customPromptTitle,
      (raw) => {
        const text = raw.trim();
        if (!text) {
          f7.dialog.alert('Cần nhập nội dung.');
          return;
        }
        if (onCustom) onCustom(text);
        else onChange(text);
      },
      undefined,
      value && !options.some((opt) => opt.value === value) ? value : '',
    );
  };

  const openPicker = () => {
    const optionButtons = options.map((opt) => ({
      text: opt.label,
      color: opt.value === value ? ('green' as const) : undefined,
      onClick() {
        onChange(opt.value);
      },
    }));

    const customButtons = allowCustom
      ? [
          {
            text: customButtonText,
            bold: true as const,
            onClick() {
              askCustom();
            },
          },
        ]
      : [];

    const actions = f7.actions.create({
      cssClass: 'ql-select-actions',
      buttons: [
        [...optionButtons, ...customButtons],
        [{ text: 'Hủy', color: 'red' as const }],
      ],
    });
    actions.open();
    actions.once('closed', () => {
      actions.destroy();
    });
  };

  return (
    <button type="button" className="ql-field-select" onClick={openPicker}>
      <span className="ql-field-select__label">{label}</span>
      <span className="ql-field-select__row">
        <span className="ql-field-select__value">{current}</span>
        <Icon f7="chevron_down" />
      </span>
    </button>
  );
}
