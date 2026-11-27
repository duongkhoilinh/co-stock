import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Page,
  List,
  ListInput,
  ListItem,
  Toggle,
  Button,
  Toolbar,
} from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { FormSelect } from '../components/FormSelect';
import { PhotoCapture } from '../components/PhotoCapture';
import { useCatalog } from '../data/CatalogContext';
import { useInventory } from '../data/InventoryContext';
import type { Category } from '../types/catalog';
import type { DeviceLocation } from '../types/catalog';
import type {
  AvailabilityStatus,
  InventoryItem,
  InventoryItemInput,
  ItemCondition,
  LocationKind,
} from '../types/inventory';
import type { ItemDetectionResult } from '../utils/detectItem';
import { conditionLabel, locationKindLabel } from '../utils/labels';
import { hideAppTabbar, showAppTabbar } from '../utils/tabbar';

const conditionOptions = (
  Object.entries(conditionLabel) as [ItemCondition, string][]
).map(([value, label]) => ({ value, label }));

interface FormState {
  name: string;
  category: string;
  locationId: string;
  /** Free-text vị trí mới khi không chọn từ danh sách. */
  locationCustom: string;
  locationDetail: string;
  quantity: string;
  unit: string;
  condition: ItemCondition;
  availability: AvailabilityStatus;
  borrowedBy: string;
  notes: string;
  tags: string;
  photoDataUrl?: string;
}

const emptyForm = (): FormState => ({
  name: '',
  category: '',
  locationId: '',
  locationCustom: '',
  locationDetail: '',
  quantity: '1',
  unit: 'cái',
  condition: 'good',
  availability: 'available',
  borrowedBy: '',
  notes: '',
  tags: '',
  photoDataUrl: undefined,
});

function itemToForm(item: InventoryItem, locations: DeviceLocation[]): FormState {
  const matched =
    locations.find(
      (loc) =>
        loc.kind === item.locationKind &&
        item.locationLabel.toLowerCase().startsWith(loc.label.toLowerCase()),
    ) ??
    locations.find((loc) => item.locationLabel.toLowerCase().includes(loc.label.toLowerCase()));

  let locationDetail = '';
  if (matched) {
    const prefix = matched.label;
    if (item.locationLabel.toLowerCase().startsWith(prefix.toLowerCase())) {
      locationDetail = item.locationLabel.slice(prefix.length).replace(/^\s*·\s*/, '').trim();
    }
  }

  return {
    name: item.name,
    category: item.category,
    locationId: matched?.id ?? '',
    locationCustom: matched ? '' : item.locationLabel,
    locationDetail: matched ? locationDetail : '',
    quantity: String(item.quantity),
    unit: item.unit,
    condition: item.condition,
    availability: item.availability,
    borrowedBy: item.borrowedBy ?? '',
    notes: item.notes ?? '',
    tags: item.tags.join(', '),
    photoDataUrl: item.photoDataUrl,
  };
}

function tabForKind(kind: LocationKind) {
  if (kind === 'room') return '/rooms/';
  if (kind === 'garden') return '/garden/';
  return '/warehouse/';
}

function applyDetection(
  form: FormState,
  result: ItemDetectionResult,
  categories: Category[],
  locations: DeviceLocation[],
): FormState {
  if (!result.identified) return form;

  const nextTags = result.tags.length
    ? Array.from(
        new Set([
          ...form.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          ...result.tags,
        ]),
      ).join(', ')
    : form.tags;

  const matchedCategory =
    categories.find((cat) => cat.name.toLowerCase() === result.category.toLowerCase()) ??
    categories.find((cat) =>
      result.category
        ? cat.name.toLowerCase().includes(result.category.toLowerCase()) ||
          result.category.toLowerCase().includes(cat.name.toLowerCase())
        : false,
    );

  const matchedLocation = result.locationKindHint
    ? locations.find((loc) => loc.kind === result.locationKindHint)
    : undefined;

  return {
    ...form,
    name: result.name || form.name,
    category: matchedCategory?.name || result.category || form.category,
    tags: nextTags,
    locationId: matchedLocation?.id || form.locationId,
    locationCustom: matchedLocation ? '' : form.locationCustom,
  };
}

async function ensureCategoryName(
  rawName: string,
  categories: Category[],
  createCategory: (input: { name: string; description: string }) => Promise<Category>,
): Promise<string> {
  const name = rawName.trim() || 'Chung';
  const existing = categories.find((cat) => cat.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing.name;
  const created = await createCategory({ name, description: '' });
  return created.name;
}

async function ensureLocation(
  form: FormState,
  locations: DeviceLocation[],
  preferredKind: LocationKind,
  createLocation: (input: {
    kind: LocationKind;
    label: string;
    description: string;
  }) => Promise<DeviceLocation>,
): Promise<DeviceLocation> {
  if (form.locationId) {
    const selected = locations.find((loc) => loc.id === form.locationId);
    if (selected) return selected;
  }

  const label = form.locationCustom.trim();
  if (!label) {
    throw new Error('Chọn vị trí hoặc nhập vị trí mới.');
  }

  const existing = locations.find(
    (loc) => loc.kind === preferredKind && loc.label.toLowerCase() === label.toLowerCase(),
  );
  if (existing) return existing;

  return createLocation({
    kind: preferredKind,
    label,
    description: '',
  });
}

function toItemInput(form: FormState, location: DeviceLocation): InventoryItemInput {
  const detail = form.locationDetail.trim();
  const locationLabel = detail ? `${location.label} · ${detail}` : location.label;

  return {
    name: form.name.trim(),
    category: form.category.trim() || 'Chung',
    locationKind: location.kind,
    locationLabel,
    quantity: Number(form.quantity) || 1,
    unit: form.unit.trim() || 'cái',
    condition: form.condition,
    availability: form.availability,
    borrowedBy: form.availability === 'borrowed' ? form.borrowedBy.trim() : undefined,
    notes: form.notes.trim() || undefined,
    tags: form.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    photoDataUrl: form.photoDataUrl,
  };
}

function hasLocation(form: FormState) {
  return Boolean(form.locationId || form.locationCustom.trim());
}

interface CreateProps {
  f7route: Router.Route;
  f7router: Router.Router;
}

export function ItemCreatePage({ f7route, f7router }: CreateProps) {
  const { createItem } = useInventory();
  const { categories, locations, getLocationsByKind, createCategory, createLocation } = useCatalog();
  const presetKind = (f7route.query.kind as LocationKind | undefined) ?? 'warehouse';
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm((prev) => {
      if (prev.locationId || prev.locationCustom) {
        const nextCategory = prev.category || categories[0]?.name || '';
        if (nextCategory === prev.category) return prev;
        return { ...prev, category: nextCategory };
      }
      const firstLoc = getLocationsByKind(presetKind)[0] ?? locations[0];
      const nextCategory = prev.category || categories[0]?.name || '';
      const nextLocationId = firstLoc?.id || '';
      if (nextCategory === prev.category && nextLocationId === prev.locationId) return prev;
      return { ...prev, category: nextCategory, locationId: nextLocationId, locationCustom: '' };
    });
  }, [categories, locations, presetKind, getLocationsByKind]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setError('Nhập tên thiết bị / dụng cụ (hoặc chụp ảnh để AI điền).');
      return;
    }
    if (!hasLocation(form)) {
      setError('Chọn vị trí hoặc nhập vị trí mới.');
      return;
    }
    if (form.availability === 'borrowed' && !form.borrowedBy.trim()) {
      setError('Nhập tên người đang mượn.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const categoryName = await ensureCategoryName(form.category, categories, createCategory);
      const location = await ensureLocation(form, locations, presetKind, createLocation);
      const created = await createItem(
        toItemInput({ ...form, category: categoryName }, location),
      );
      f7router.navigate(`/item/${created.id}/`, { reloadCurrent: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được lên Supabase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ItemFormShell
      title="Thêm thiết bị"
      form={form}
      onChange={setForm}
      error={error}
      submitLabel={saving ? 'Đang lưu…' : 'Tạo món'}
      onSubmit={onSubmit}
      backHref={tabForKind(presetKind)}
      submitDisabled={saving}
      categories={categories}
      locations={locations}
      preferredKind={presetKind}
    />
  );
}

interface EditProps {
  f7route: Router.Route;
  f7router: Router.Router;
}

export function ItemEditPage({ f7route, f7router }: EditProps) {
  const id = f7route.params.id ?? '';
  const { getItemById } = useInventory();
  const { locations } = useCatalog();
  const existing = getItemById(id);

  if (!existing) {
    return (
      <Page
        name="item-edit-missing"
        onPageBeforeIn={hideAppTabbar}
        onPageBeforeOut={showAppTabbar}
        onPageBeforeRemove={showAppTabbar}
      >
        <AppNavbar title="Sửa" back showThemeToggle={false} />
        <div className="ql-page-shell">
          <h1 className="ql-section-title">Không tìm thấy</h1>
          <p className="ql-page-intro">Món này đã bị xóa hoặc không tồn tại.</p>
        </div>
      </Page>
    );
  }

  return (
    <ItemEditForm
      key={existing.id}
      item={existing}
      locations={locations}
      onSaved={(itemId) => f7router.navigate(`/item/${itemId}/`, { reloadCurrent: true })}
    />
  );
}

function ItemEditForm({
  item,
  locations,
  onSaved,
}: {
  item: InventoryItem;
  locations: DeviceLocation[];
  onSaved: (id: string) => void;
}) {
  const { updateItem } = useInventory();
  const { categories, createCategory, createLocation } = useCatalog();
  const [form, setForm] = useState<FormState>(() => itemToForm(item, locations));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!form.locationId && !form.locationCustom && locations.length > 0) {
      setForm(itemToForm(item, locations));
    }
  }, [locations, item, form.locationId, form.locationCustom]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setError('Nhập tên thiết bị / dụng cụ.');
      return;
    }
    if (!hasLocation(form)) {
      setError('Chọn vị trí hoặc nhập vị trí mới.');
      return;
    }
    if (form.availability === 'borrowed' && !form.borrowedBy.trim()) {
      setError('Nhập tên người đang mượn.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const categoryName = await ensureCategoryName(form.category, categories, createCategory);
      const location = await ensureLocation(form, locations, item.locationKind, createLocation);
      await updateItem(item.id, toItemInput({ ...form, category: categoryName }, location));
      onSaved(item.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được lên Supabase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ItemFormShell
      title="Sửa thiết bị"
      form={form}
      onChange={setForm}
      error={error}
      submitLabel={saving ? 'Đang lưu…' : 'Lưu thay đổi'}
      onSubmit={onSubmit}
      backHref={`/item/${item.id}/`}
      submitDisabled={saving}
      categories={categories}
      locations={locations}
      preferredKind={item.locationKind}
    />
  );
}

interface ShellProps {
  title: string;
  form: FormState;
  onChange: (next: FormState) => void;
  error: string;
  submitLabel: string;
  onSubmit: (event: FormEvent) => void | Promise<void>;
  backHref: string;
  submitDisabled?: boolean;
  categories: Category[];
  locations: DeviceLocation[];
  preferredKind?: LocationKind;
}

function ItemFormShell({
  title,
  form,
  onChange,
  error,
  submitLabel,
  onSubmit,
  backHref,
  submitDisabled = false,
  categories,
  locations,
  preferredKind,
}: ShellProps) {
  const formRef = useRef(form);
  formRef.current = form;

  const patch = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const next = { ...formRef.current, [key]: value };
    formRef.current = next;
    onChange(next);
  };

  const categoryOptions = categories.map((cat) => ({ value: cat.name, label: cat.name }));
  const sortedLocations = [...locations].sort((a, b) => {
    if (preferredKind) {
      if (a.kind === preferredKind && b.kind !== preferredKind) return -1;
      if (b.kind === preferredKind && a.kind !== preferredKind) return 1;
    }
    return a.label.localeCompare(b.label);
  });
  const locationOptions = sortedLocations.map((loc) => ({
    value: loc.id,
    label: `${loc.label} (${locationKindLabel[loc.kind]})`,
  }));

  const locationDisplayValue = form.locationId || (form.locationCustom ? '__custom__' : '');
  const locationDisplayOptions = form.locationCustom
    ? [
        ...locationOptions,
        { value: '__custom__', label: `${form.locationCustom} (mới)` },
      ]
    : locationOptions;

  return (
    <Page
      name="item-form"
      className="ql-form-page"
      onPageBeforeIn={hideAppTabbar}
      onPageBeforeOut={showAppTabbar}
      onPageBeforeRemove={showAppTabbar}
    >
      <AppNavbar title={title} back backHref={backHref} />

      <Toolbar bottom className="ql-form-toolbar">
        <Button
          fill
          large
          round
          className="ql-form-footer__btn"
          disabled={submitDisabled}
          onClick={() => {
            const formEl = document.getElementById('item-form') as HTMLFormElement | null;
            formEl?.requestSubmit();
          }}
        >
          {submitLabel}
        </Button>
      </Toolbar>

      <form id="item-form" className="ql-form" onSubmit={onSubmit}>
        <PhotoCapture
          photoDataUrl={form.photoDataUrl}
          onPhotoChange={(photoDataUrl) => {
            const next = { ...formRef.current, photoDataUrl };
            formRef.current = next;
            onChange(next);
          }}
          onDetected={(result) => {
            const next = applyDetection(formRef.current, result, categories, locations);
            formRef.current = next;
            onChange(next);
          }}
        />

        <List className="ql-form-list">
          <ListInput
            label="Tên *"
            type="text"
            placeholder="VD: Máy khoan pin"
            value={form.name}
            onInput={(e) => patch('name', (e.target as HTMLInputElement).value)}
          />
          <li className="ql-form-select-li">
            <FormSelect
              label="Danh mục"
              value={form.category}
              options={categoryOptions}
              emptyText="Chọn hoặc nhập mới"
              allowCustom
              customButtonText="Nhập danh mục mới…"
              customPromptTitle="Danh mục mới"
              customPromptPlaceholder="VD: Dụng cụ điện"
              onChange={(value) => patch('category', value)}
              onCustom={(text) => patch('category', text)}
            />
          </li>
          <li className="ql-form-select-li">
            <FormSelect
              label="Vị trí *"
              value={locationDisplayValue}
              options={locationDisplayOptions}
              emptyText="Chọn hoặc nhập mới"
              allowCustom
              customButtonText="Nhập vị trí mới…"
              customPromptTitle="Vị trí mới"
              customPromptPlaceholder="VD: Nhà kho phụ / Ban công"
              onChange={(value) => {
                if (value === '__custom__') return;
                const next = { ...formRef.current, locationId: value, locationCustom: '' };
                formRef.current = next;
                onChange(next);
              }}
              onCustom={(text) => {
                const next = { ...formRef.current, locationId: '', locationCustom: text };
                formRef.current = next;
                onChange(next);
              }}
            />
          </li>
          <ListInput
            label="Chi tiết trong vị trí"
            type="text"
            placeholder="VD: Kệ A2 / Tủ trên (tuỳ chọn)"
            value={form.locationDetail}
            onInput={(e) => patch('locationDetail', (e.target as HTMLInputElement).value)}
          />
          <ListInput
            label="Số lượng"
            type="number"
            min={1}
            value={form.quantity}
            onInput={(e) => patch('quantity', (e.target as HTMLInputElement).value)}
          />
          <ListInput
            label="Đơn vị"
            type="text"
            placeholder="cái / lon / bao..."
            value={form.unit}
            onInput={(e) => patch('unit', (e.target as HTMLInputElement).value)}
          />
          <li className="ql-form-select-li">
            <FormSelect
              label="Tình trạng vật lý"
              value={form.condition}
              options={conditionOptions}
              onChange={(value) => patch('condition', value as ItemCondition)}
            />
          </li>
          <ListItem title="Đang cho ai đó mượn">
            <Toggle
              slot="after"
              checked={form.availability === 'borrowed'}
              onChange={(e) =>
                patch('availability', (e.target as HTMLInputElement).checked ? 'borrowed' : 'available')
              }
            />
          </ListItem>
          {form.availability === 'borrowed' ? (
            <ListInput
              label="Người mượn *"
              type="text"
              placeholder="VD: Minh"
              value={form.borrowedBy}
              onInput={(e) => patch('borrowedBy', (e.target as HTMLInputElement).value)}
            />
          ) : null}
          <ListInput
            label="Ghi chú"
            type="textarea"
            placeholder="Ghi chú thêm..."
            value={form.notes}
            onInput={(e) => patch('notes', (e.target as HTMLTextAreaElement).value)}
          />
          <ListInput
            label="Tags"
            type="text"
            placeholder="cách nhau bởi dấu phẩy"
            value={form.tags}
            onInput={(e) => patch('tags', (e.target as HTMLInputElement).value)}
          />
        </List>
        {error ? <p className="ql-form-error">{error}</p> : null}
      </form>
    </Page>
  );
}
