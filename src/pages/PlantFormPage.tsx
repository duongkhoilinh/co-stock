import { FormEvent, useRef, useState } from 'react';
import { Page, List, ListInput, Button, Toolbar, f7 } from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { FormSelect } from '../components/FormSelect';
import { PhotoCapture } from '../components/PhotoCapture';
import { useGarden } from '../data/GardenContext';
import type { GardenPlant, PlantKind } from '../types/garden';
import {
  detectPlantFromPhoto,
  type PlantDetectionResult,
} from '../utils/detectPlant';
import { plantKindOptions } from '../utils/garden';
import { hideAppTabbar } from '../utils/tabbar';

interface FormState {
  name: string;
  kind: PlantKind;
  spot: string;
  careTip: string;
  photoDataUrl?: string;
}

const emptyForm = (): FormState => ({
  name: '',
  kind: 'flower',
  spot: '',
  careTip: '',
  photoDataUrl: undefined,
});

function plantToForm(plant: GardenPlant): FormState {
  return {
    name: plant.name,
    kind: plant.kind,
    spot: plant.spot,
    careTip: plant.careTip ?? '',
    photoDataUrl: plant.photoDataUrl,
  };
}

function applyPlantDetection(form: FormState, result: PlantDetectionResult): FormState {
  return {
    ...form,
    name: result.name || form.name,
    kind: result.kind || form.kind,
    careTip: result.careTip || form.careTip,
    spot: form.spot.trim() ? form.spot : result.spotHint || form.spot,
  };
}

interface CreateProps {
  f7router: Router.Router;
}

export function PlantCreatePage({ f7router }: CreateProps) {
  const { addPlant } = useGarden();
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setError('Nhập tên cây / hoa (hoặc chụp ảnh để AI điền).');
      return;
    }
    if (!form.spot.trim()) {
      setError('Nhập vị trí trong vườn.');
      return;
    }

    setSaving(true);
    setError('');
    void (async () => {
      try {
        await addPlant({
          name: form.name,
          kind: form.kind,
          spot: form.spot,
          waterEveryDays: 2,
          careTip: form.careTip.trim() || undefined,
          photoDataUrl: form.photoDataUrl,
        });
        f7.toast.show({
          text: `Đã thêm “${form.name.trim()}”`,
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
    <PlantFormShell
      title="Thêm cây / hoa"
      form={form}
      onChange={setForm}
      error={error}
      submitLabel={saving ? 'Đang lưu…' : 'Thêm vào vườn'}
      onSubmit={onSubmit}
      submitDisabled={saving}
    />
  );
}

interface EditProps {
  f7route: Router.Route;
  f7router: Router.Router;
}

export function PlantEditPage({ f7route, f7router }: EditProps) {
  const id = f7route.params.id ?? '';
  const { getPlantById, loading } = useGarden();
  const existing = getPlantById(id);

  if (loading && !existing) {
    return (
      <Page
        name="plant-edit-loading"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Sửa" back backHref="/garden/" showThemeToggle={false} />
        <div className="ql-page-shell">
          <p className="ql-page-intro">Đang tải từ Supabase…</p>
        </div>
      </Page>
    );
  }

  if (!existing) {
    return (
      <Page
        name="plant-edit-missing"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Sửa" back backHref="/garden/" showThemeToggle={false} />
        <div className="ql-page-shell">
          <h1 className="ql-section-title">Không tìm thấy</h1>
          <p className="ql-page-intro">Cây / hoa này đã bị xóa hoặc không tồn tại.</p>
          <Button fill round href="/garden/">
            Về chăm vườn
          </Button>
        </div>
      </Page>
    );
  }

  return (
    <PlantEditForm
      key={existing.id}
      plant={existing}
      onSaved={() => f7router.back(`/garden/plant/${existing.id}/`, { force: true })}
    />
  );
}

function PlantEditForm({
  plant,
  onSaved,
}: {
  plant: GardenPlant;
  onSaved: () => void;
}) {
  const { savePlant } = useGarden();
  const [form, setForm] = useState<FormState>(() => plantToForm(plant));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setError('Nhập tên cây / hoa (hoặc chụp ảnh để AI điền).');
      return;
    }
    if (!form.spot.trim()) {
      setError('Nhập vị trí trong vườn.');
      return;
    }

    setSaving(true);
    setError('');
    void (async () => {
      try {
        await savePlant(plant.id, {
          name: form.name,
          kind: form.kind,
          spot: form.spot,
          waterEveryDays: plant.waterEveryDays,
          lastWateredAt: plant.lastWateredAt,
          careTip: form.careTip.trim() || undefined,
          photoDataUrl: form.photoDataUrl,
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
    <PlantFormShell
      title="Sửa cây / hoa"
      form={form}
      onChange={setForm}
      error={error}
      submitLabel={saving ? 'Đang lưu…' : 'Lưu thay đổi'}
      onSubmit={onSubmit}
      submitDisabled={saving}
    />
  );
}

interface ShellProps {
  title: string;
  form: FormState;
  onChange: (next: FormState) => void;
  error: string;
  submitLabel: string;
  onSubmit: (event: FormEvent) => void;
  submitDisabled?: boolean;
}

function PlantFormShell({
  title,
  form,
  onChange,
  error,
  submitLabel,
  onSubmit,
  submitDisabled = false,
}: ShellProps) {
  const formRef = useRef(form);
  formRef.current = form;

  const patch = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    onChange({ ...form, [key]: value });
  };

  return (
    <Page
      name="plant-form"
      className="ql-form-page"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar slot="fixed" title={title} back backHref="/garden/" />

      <Toolbar bottom slot="fixed" className="ql-form-toolbar">
        <Button
          fill
          large
          round
          className="ql-form-footer__btn"
          disabled={submitDisabled}
          onClick={() => {
            const formEl = document.getElementById('plant-form') as HTMLFormElement | null;
            formEl?.requestSubmit();
          }}
        >
          {submitLabel}
        </Button>
      </Toolbar>

      <form id="plant-form" className="ql-form" onSubmit={onSubmit}>
        <PhotoCapture
          photoDataUrl={form.photoDataUrl}
          title="Ảnh cây / hoa"
          hint="Chụp hoặc chọn ảnh để AI gợi ý tên, loại và mẹo chăm."
          alt="Ảnh cây hoặc hoa"
          failHint="Không xác định được rõ — hãy nhập tên và loại thủ công."
          detect={detectPlantFromPhoto}
          onPhotoChange={(photoDataUrl) => {
            const next = { ...formRef.current, photoDataUrl };
            formRef.current = next;
            onChange(next);
          }}
          onDetected={(result) => {
            if (!result.identified) return;
            const detection = result as PlantDetectionResult;
            const next = applyPlantDetection(formRef.current, detection);
            formRef.current = next;
            onChange(next);
          }}
        />

        <div className="ql-page-shell" style={{ paddingBottom: 8 }}>
          <p className="ql-page-intro">
            Điền thông tin cơ bản và mẹo chăm sóc theo từng giống — hoặc để AI điền từ ảnh.
          </p>
        </div>

        <List className="ql-form-list">
          <ListInput
            label="Tên *"
            type="text"
            placeholder="VD: Hồng tỉ muội"
            value={form.name}
            onInput={(e) => patch('name', (e.target as HTMLInputElement).value)}
          />
          <li className="ql-form-select-li">
            <FormSelect
              label="Loại"
              value={form.kind}
              options={plantKindOptions}
              onChange={(value) => patch('kind', value as PlantKind)}
            />
          </li>
          <ListInput
            label="Vị trí trong vườn *"
            type="text"
            placeholder="VD: Sân sau · Bồn phải"
            value={form.spot}
            onInput={(e) => patch('spot', (e.target as HTMLInputElement).value)}
          />
          <ListInput
            label="Mẹo chăm sóc"
            type="textarea"
            placeholder="VD: Tưới gốc, tránh ướt lá buổi tối…"
            value={form.careTip}
            onInput={(e) => patch('careTip', (e.target as HTMLTextAreaElement).value)}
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
