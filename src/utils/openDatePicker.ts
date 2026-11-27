import { f7 } from 'framework7-react';

const MONTH_NAMES = [
  'Thg 1',
  'Thg 2',
  'Thg 3',
  'Thg 4',
  'Thg 5',
  'Thg 6',
  'Thg 7',
  'Thg 8',
  'Thg 9',
  'Thg 10',
  'Thg 11',
  'Thg 12',
];

const DAY_NAMES_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function toLocalIso(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function openDatePicker(options: {
  value?: string;
  minDate?: Date;
  maxDate?: Date;
  placeholder?: string;
  onPick: (iso: string) => void;
}) {
  const initial = options.value
    ? new Date(`${options.value}T12:00:00`)
    : new Date();

  const calendar = f7.calendar.create({
    openIn: 'sheet',
    cssClass: 'ql-calendar',
    backdrop: true,
    closeOnSelect: true,
    rangePicker: false,
    value: [Number.isNaN(initial.getTime()) ? new Date() : initial],
    minDate: options.minDate,
    maxDate: options.maxDate,
    dateFormat: 'dd/mm/yyyy',
    header: true,
    footer: false,
    toolbarCloseText: 'Xong',
    headerPlaceholder: options.placeholder ?? 'Chọn ngày',
    monthNames: MONTH_NAMES,
    dayNamesShort: DAY_NAMES_SHORT,
    on: {
      closed() {
        calendar.destroy();
      },
      change(_cal, value) {
        const picked = Array.isArray(value) ? value[0] : undefined;
        if (!(picked instanceof Date) || Number.isNaN(picked.getTime())) return;
        options.onPick(toLocalIso(picked));
      },
    },
  });

  calendar.open();
  return calendar;
}
