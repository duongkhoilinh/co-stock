import { FormEvent, useState } from 'react';
import { Page, List, ListInput, Link, Icon, f7 } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { FormSelect } from '../components/FormSelect';
import { useCatalog } from '../data/CatalogContext';
import type { DeviceLocation } from '../types/catalog';
import type { LocationKind } from '../types/inventory';
import { locationKindLabel } from '../utils/labels';
import { hideAppTabbar } from '../utils/tabbar';

const kindOptions = (
  Object.entries(locationKindLabel) as [LocationKind, string][]
).map(([value, label]) => ({ value, label }));

const kindIcon: Record<LocationKind, string> = {
  warehouse: 'shippingbox_fill',
  room: 'house_fill',
  garden: 'tree',
};

export function LocationsPage() {
  const {
    locations,
    loading,
    error,
    refresh,
    createLocation,
    updateLocationById,
    removeLocation,
  } = useCatalog();
  const [editing, setEditing] = useState<DeviceLocation | null>(null);
  const [kind, setKind] = useState<LocationKind>('warehouse');
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditing(null);
    setKind('warehouse');
    setLabel('');
    setDescription('');
    setFormError('');
  };

  const startEdit = (location: DeviceLocation) => {
    setEditing(location);
    setKind(location.kind);
    setLabel(location.label);
    setDescription(location.description);
    setFormError('');
    document.getElementById('location-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const trimmed = label.trim();
    if (!trimmed) {
      setFormError('Nhập tên vị trí (vd: Bếp, Nhà kho chính).');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await updateLocationById(editing.id, {
          kind,
          label: trimmed,
          description,
          sortOrder: editing.sortOrder,
        });
      } else {
        await createLocation({
          kind,
          label: trimmed,
          description,
          sortOrder: (locations[locations.length - 1]?.sortOrder ?? 0) + 10,
        });
      }
      resetForm();
      f7.toast.show({
        text: editing ? 'Đã cập nhật vị trí' : 'Đã thêm vị trí',
        position: 'center',
        closeTimeout: 1600,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Không lưu được vị trí.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (location: DeviceLocation) => {
    f7.dialog.confirm(`Xóa vị trí “${location.label}”?`, 'Xóa vị trí', () => {
      void (async () => {
        try {
          await removeLocation(location.id);
          if (editing?.id === location.id) resetForm();
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không xóa được.');
        }
      })();
    });
  };

  const canSave = Boolean(label.trim()) && !saving;

  return (
    <Page
      name="locations"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar
        slot="fixed"
        title="Vị trí"
        back
        backHref="/stats/"
        showThemeToggle={false}
        right={
          <>
            {editing ? (
              <Link
                iconOnly
                iconF7="xmark"
                className="ql-nav-btn"
                aria-label="Hủy sửa"
                onClick={resetForm}
              />
            ) : null}
            <Link
              iconOnly
              iconF7={saving ? 'arrow_2_circlepath' : 'checkmark'}
              className={`ql-nav-btn${canSave ? ' ql-nav-btn--accent' : ''}`}
              aria-label={editing ? 'Cập nhật vị trí' : 'Thêm vị trí'}
              onClick={() => {
                if (!canSave) return;
                const formEl = document.getElementById('location-form') as HTMLFormElement | null;
                formEl?.requestSubmit();
              }}
            />
          </>
        }
      />

      <div className="ql-manage">
        <p className="ql-page-intro">Kho, bếp, sân sau… — gán cho thiết bị.</p>
        {loading ? <p className="ql-page-intro">Đang tải…</p> : null}
        {error ? (
          <p className="ql-form-error">
            {error}{' '}
            <button type="button" className="ql-text-danger" onClick={() => void refresh()}>
              Thử lại
            </button>
          </p>
        ) : null}

        <form id="location-form" className="ql-manage-form" onSubmit={(e) => void onSubmit(e)}>
          <div className="ql-manage-form__head">
            <Icon f7={editing ? 'pencil' : 'mappin_and_ellipse'} />
            <div>
              <strong>{editing ? 'Sửa vị trí' : 'Thêm vị trí'}</strong>
              {editing ? <span>{editing.label}</span> : <span>Nhập tên rồi bấm ✓ trên header</span>}
            </div>
          </div>
          <List className="ql-form-list">
            <li className="ql-form-select-li">
              <FormSelect
                label="Khu vực"
                value={kind}
                options={kindOptions}
                onChange={(value) => setKind(value as LocationKind)}
              />
            </li>
            <ListInput
              label="Tên vị trí *"
              type="text"
              placeholder="VD: Nhà kho chính / Bếp"
              value={label}
              onInput={(e) => setLabel((e.target as HTMLInputElement).value)}
            />
            <ListInput
              label="Mô tả"
              type="textarea"
              placeholder="Ghi chú ngắn…"
              value={description}
              onInput={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
            />
          </List>
          {formError ? <p className="ql-form-error">{formError}</p> : null}
        </form>

        <div className="ql-manage-list-head">
          <h2>Danh sách</h2>
          <span>{locations.length}</span>
        </div>

        {locations.length === 0 ? (
          <div className="ql-manage-empty">
            <Icon f7="mappin" />
            <p>Chưa có vị trí</p>
          </div>
        ) : (
          <ul className="ql-manage-list">
            {locations.map((location) => (
              <li
                key={location.id}
                className={`ql-manage-item${editing?.id === location.id ? ' is-active' : ''}`}
              >
                <div className="ql-manage-item__icon" data-kind={location.kind} aria-hidden>
                  <Icon f7={kindIcon[location.kind]} />
                </div>
                <div className="ql-manage-item__body">
                  <strong>{location.label}</strong>
                  <span>
                    {locationKindLabel[location.kind]}
                    {location.description ? ` · ${location.description}` : ''}
                  </span>
                </div>
                <div className="ql-manage-item__actions">
                  <button
                    type="button"
                    className="ql-icon-action"
                    aria-label={`Sửa ${location.label}`}
                    onClick={() => startEdit(location)}
                  >
                    <Icon f7="pencil" />
                  </button>
                  <button
                    type="button"
                    className="ql-icon-action ql-icon-action--danger"
                    aria-label={`Xóa ${location.label}`}
                    onClick={() => confirmDelete(location)}
                  >
                    <Icon f7="trash" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  );
}
