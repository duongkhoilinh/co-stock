import { FormEvent, useState } from 'react';
import { Page, List, ListInput, Button, Toolbar, Icon, f7 } from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { FormSelect } from '../components/FormSelect';
import { useFood } from '../data/FoodContext';
import type { FoodItem, FoodPlace } from '../types/food';
import { foodPlaceOptions } from '../utils/food';
import { openDatePicker } from '../utils/openDatePicker';
import { hideAppTabbar } from '../utils/tabbar';

interface FormState {
  name: string;
  purpose: string;
  expiresAt: string;
  place: FoodPlace;
  note: string;
}

const emptyForm = (): FormState => ({
  name: '',
  purpose: '',
  expiresAt: '',
  place: 'fridge',
  note: '',
});

function itemToForm(item: FoodItem): FormState {
  return {
    name: item.name,
    purpose: item.purpose ?? '',
    expiresAt: item.expiresAt ?? '',
    place: item.place,
    note: item.note ?? '',
  };
}

function formatViDate(iso?: string) {
  if (!iso) return 'Không hết hạn';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function FoodFormShell({
  title,
  form,
  onChange,
  error,
  submitLabel,
  onSubmit,
  submitDisabled = false,
}: {
  title: string;
  form: FormState;
  onChange: (next: FormState) => void;
  error: string;
  submitLabel: string;
  onSubmit: (event: FormEvent) => void;
  submitDisabled?: boolean;
}) {
  const patch = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    onChange({ ...form, [key]: value });
  };

  const openExpiryPicker = () => {
    openDatePicker({
      value: form.expiresAt || undefined,
      placeholder: 'Chọn hạn sử dụng',
      onPick: (iso) => patch('expiresAt', iso),
    });
  };

  return (
    <Page
      name="food-form"
      className="ql-form-page"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar slot="fixed" title={title} back backHref="/food/" />

      <Toolbar bottom slot="fixed" className="ql-form-toolbar">
        <Button
          fill
          large
          round
          className="ql-form-footer__btn"
          disabled={submitDisabled}
          onClick={() => {
            const formEl = document.getElementById('food-form') as HTMLFormElement | null;
            formEl?.requestSubmit();
          }}
        >
          {submitLabel}
        </Button>
      </Toolbar>

      <form id="food-form" className="ql-form" onSubmit={onSubmit}>
        <div className="ql-page-shell" style={{ paddingBottom: 8 }}>
          <p className="ql-page-intro">
            Ghi tên, công dụng, hạn sử dụng và chỗ để để dễ tìm khi nấu.
          </p>
        </div>

        <List className="ql-form-list">
          <ListInput
            label="Tên *"
            type="text"
            placeholder="VD: Sữa tươi"
            value={form.name}
            onInput={(e) => patch('name', (e.target as HTMLInputElement).value)}
          />
          <ListInput
            label="Công dụng"
            type="text"
            placeholder="VD: Uống / pha cà phê"
            value={form.purpose}
            onInput={(e) => patch('purpose', (e.target as HTMLInputElement).value)}
          />
          <li>
            <div className="item-content item-input">
              <div className="item-inner">
                <div className="item-title item-label">Hạn sử dụng</div>
                <div className="item-input-wrap">
                  <div className="ql-food-expiry-field">
                    <button type="button" className="ql-job-date-picker" onClick={openExpiryPicker}>
                      <span>{formatViDate(form.expiresAt || undefined)}</span>
                      <Icon f7="calendar" />
                    </button>
                    {form.expiresAt ? (
                      <button
                        type="button"
                        className="ql-food-expiry-clear"
                        onClick={() => patch('expiresAt', '')}
                      >
                        Xóa hạn
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </li>
          <li className="ql-form-select-li">
            <FormSelect
              label="Vị trí *"
              value={form.place}
              options={foodPlaceOptions}
              onChange={(value) => patch('place', value as FoodPlace)}
            />
          </li>
          <ListInput
            label="Ghi chú"
            type="textarea"
            placeholder="VD: Mở rồi dùng trong 3 ngày…"
            value={form.note}
            onInput={(e) => patch('note', (e.target as HTMLTextAreaElement).value)}
          />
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

interface CreateProps {
  f7router: Router.Router;
}

export function FoodCreatePage({ f7router }: CreateProps) {
  const { addItem } = useFood();
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setError('Nhập tên thực phẩm.');
      return;
    }

    setSaving(true);
    setError('');
    void (async () => {
      try {
        await addItem({
          name: form.name,
          purpose: form.purpose.trim() || undefined,
          expiresAt: form.expiresAt.trim() || undefined,
          place: form.place,
          note: form.note.trim() || undefined,
        });
        f7.toast.show({
          text: `Đã thêm “${form.name.trim()}”`,
          position: 'center',
          closeTimeout: 1800,
        });
        f7router.back('/food/', { force: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không lưu được trên Supabase.');
      } finally {
        setSaving(false);
      }
    })();
  };

  return (
    <FoodFormShell
      title="Thêm thực phẩm"
      form={form}
      onChange={setForm}
      error={error}
      submitLabel={saving ? 'Đang lưu…' : 'Lưu thực phẩm'}
      onSubmit={onSubmit}
      submitDisabled={saving}
    />
  );
}

interface EditProps {
  f7route: Router.Route;
  f7router: Router.Router;
}

export function FoodEditPage({ f7route, f7router }: EditProps) {
  const id = f7route.params.id ?? '';
  const { getById, loading } = useFood();
  const existing = getById(id);

  if (loading && !existing) {
    return (
      <Page
        name="food-edit-loading"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Sửa" back backHref="/food/" showThemeToggle={false} />
        <div className="ql-page-shell">
          <p className="ql-page-intro">Đang tải từ Supabase…</p>
        </div>
      </Page>
    );
  }

  if (!existing) {
    return (
      <Page
        name="food-edit-missing"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Sửa" back backHref="/food/" showThemeToggle={false} />
        <div className="ql-page-shell">
          <h1 className="ql-section-title">Không tìm thấy</h1>
          <p className="ql-page-intro">Món này đã bị xóa hoặc không tồn tại.</p>
          <Button fill round href="/food/">
            Về thực phẩm
          </Button>
        </div>
      </Page>
    );
  }

  return (
    <FoodEditForm
      key={existing.id}
      item={existing}
      onSaved={() => f7router.back(`/food/${existing.id}/`, { force: true })}
    />
  );
}

function FoodEditForm({
  item,
  onSaved,
}: {
  item: FoodItem;
  onSaved: () => void;
}) {
  const { saveItem } = useFood();
  const [form, setForm] = useState<FormState>(() => itemToForm(item));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setError('Nhập tên thực phẩm.');
      return;
    }

    setSaving(true);
    setError('');
    void (async () => {
      try {
        await saveItem(item.id, {
          name: form.name,
          purpose: form.purpose.trim() || undefined,
          expiresAt: form.expiresAt.trim() || undefined,
          place: form.place,
          note: form.note.trim() || undefined,
        });
        f7.toast.show({
          text: 'Đã lưu thay đổi',
          position: 'center',
          closeTimeout: 1600,
        });
        onSaved();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không lưu được trên Supabase.');
      } finally {
        setSaving(false);
      }
    })();
  };

  return (
    <FoodFormShell
      title="Sửa thực phẩm"
      form={form}
      onChange={setForm}
      error={error}
      submitLabel={saving ? 'Đang lưu…' : 'Lưu thay đổi'}
      onSubmit={onSubmit}
      submitDisabled={saving}
    />
  );
}
