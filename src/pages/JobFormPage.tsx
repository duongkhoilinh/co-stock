import { FormEvent, useState } from 'react';
import { Page, List, ListInput, Button, Toolbar, Icon, f7 } from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { useGarden } from '../data/GardenContext';
import { todayIso } from '../utils/labels';
import { openDatePicker } from '../utils/openDatePicker';
import { hideAppTabbar } from '../utils/tabbar';

interface FormState {
  title: string;
  detail: string;
  dueAt: string;
}

const emptyForm = (): FormState => ({
  title: '',
  detail: '',
  dueAt: todayIso(),
});

function formatViDate(iso?: string) {
  if (!iso) return 'Chọn ngày';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

interface CreateProps {
  f7router: Router.Router;
}

export function JobCreatePage({ f7router }: CreateProps) {
  const { addJob } = useGarden();
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const patch = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const openDueDatePicker = () => {
    openDatePicker({
      value: form.dueAt,
      minDate: new Date(),
      placeholder: 'Chọn ngày làm',
      onPick: (iso) => patch('dueAt', iso),
    });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.title.trim()) {
      setError('Nhập tên công việc.');
      return;
    }
    if (!form.dueAt.trim()) {
      setError('Chọn ngày dự kiến.');
      return;
    }

    setSaving(true);
    setError('');
    void (async () => {
      try {
        await addJob({
          title: form.title,
          detail: form.detail.trim() || undefined,
          dueAt: form.dueAt,
        });
        f7.toast.show({
          text: `Đã lên lịch · ${formatViDate(form.dueAt)}`,
          position: 'center',
          closeTimeout: 1800,
        });
        f7router.back('/garden/', { force: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không lưu được trên Supabase.');
      } finally {
        setSaving(false);
      }
    })();
  };

  return (
    <Page
      name="job-form"
      className="ql-form-page"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar slot="fixed" title="Tạo lịch" back backHref="/garden/" />

      <Toolbar bottom slot="fixed" className="ql-form-toolbar">
        <Button
          fill
          large
          round
          className="ql-form-footer__btn"
          disabled={saving}
          onClick={() => {
            const formEl = document.getElementById('job-form') as HTMLFormElement | null;
            formEl?.requestSubmit();
          }}
        >
          {saving ? 'Đang lưu…' : 'Lưu lịch'}
        </Button>
      </Toolbar>

      <form id="job-form" className="ql-form" onSubmit={onSubmit}>
        <div className="ql-page-shell" style={{ paddingBottom: 8 }}>
          <p className="ql-page-intro">
            Tạo công việc sẽ làm trong thời gian tới. Khi xong, xác nhận để lưu lịch sử.
          </p>
        </div>

        <List className="ql-form-list">
          <ListInput
            label="Công việc *"
            type="text"
            placeholder="VD: Cắt cỏ sân sau"
            value={form.title}
            onInput={(e) => patch('title', (e.target as HTMLInputElement).value)}
          />
          <ListInput
            label="Chi tiết"
            type="textarea"
            placeholder="VD: Cắt buổi sáng, gom cỏ bỏ compost…"
            value={form.detail}
            onInput={(e) => patch('detail', (e.target as HTMLTextAreaElement).value)}
          />
          <li>
            <div className="item-content item-input">
              <div className="item-inner">
                <div className="item-title item-label">Ngày dự kiến *</div>
                <div className="item-input-wrap">
                  <button
                    type="button"
                    className="ql-job-date-picker"
                    onClick={openDueDatePicker}
                  >
                    <span>{formatViDate(form.dueAt)}</span>
                    <Icon f7="calendar" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        </List>

        {error ? (
          <div className="ql-page-shell" style={{ paddingTop: 4 }}>
            <p className="ql-form-error">{error}</p>
          </div>
        ) : null}
      </form>
    </Page>
  );
}
