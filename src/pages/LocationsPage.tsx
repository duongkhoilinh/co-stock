import { FormEvent, useState } from 'react';
import { Page, List, ListInput, Button, Toolbar, f7 } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { FormSelect } from '../components/FormSelect';
import { useCatalog } from '../data/CatalogContext';
import type { DeviceLocation } from '../types/catalog';
import type { LocationKind } from '../types/inventory';
import { locationKindLabel } from '../utils/labels';
import { hideAppTabbar, showAppTabbar } from '../utils/tabbar';

const kindOptions = (
  Object.entries(locationKindLabel) as [LocationKind, string][]
).map(([value, label]) => ({ value, label }));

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

  return (
    <Page
      name="locations"
      className="ql-form-page"
      onPageBeforeIn={hideAppTabbar}
      onPageBeforeOut={showAppTabbar}
      onPageBeforeRemove={showAppTabbar}
    >
      <AppNavbar title="Vị trí" back backHref="/stats/" />

      <Toolbar bottom className="ql-form-toolbar">
        <Button fill large round className="ql-form-footer__btn" disabled={saving} onClick={() => {
          const formEl = document.getElementById('location-form') as HTMLFormElement | null;
          formEl?.requestSubmit();
        }}>
          {saving ? 'Đang lưu…' : editing ? 'Cập nhật' : 'Thêm vị trí'}
        </Button>
      </Toolbar>

      <div className="ql-page-shell">
        <p className="ql-page-intro">Kho, bếp, sân sau… — dùng khi gán vị trí cho thiết bị.</p>
        {loading ? <p className="ql-page-intro">Đang tải…</p> : null}
        {error ? (
          <p className="ql-form-error">
            {error}{' '}
            <button type="button" className="ql-text-danger" onClick={() => void refresh()}>
              Thử lại
            </button>
          </p>
        ) : null}
      </div>

      <form id="location-form" className="ql-form" onSubmit={(e) => void onSubmit(e)}>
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
            placeholder="VD: Nhà kho chính / Bếp / Sân sau"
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
        {editing ? (
          <p className="ql-page-intro" style={{ paddingTop: 0 }}>
            Đang sửa: <strong>{editing.label}</strong>{' '}
            <button type="button" className="ql-text-link" onClick={resetForm}>
              Hủy
            </button>
          </p>
        ) : null}
        {formError ? <p className="ql-form-error">{formError}</p> : null}
      </form>

      <div className="ql-section-head">
        <h2>Danh sách</h2>
        <span className="ql-muted" style={{ fontSize: '0.85rem' }}>
          {locations.length} vị trí
        </span>
      </div>

      <div className="ql-sheet">
        {locations.length === 0 ? (
          <div className="ql-sheet__row">
            <span>Chưa có vị trí</span>
          </div>
        ) : (
          locations.map((location) => (
            <div key={location.id} className="ql-sheet__row ql-sheet__row--stack">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                <strong>{location.label}</strong>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="button" className="ql-text-link" onClick={() => startEdit(location)}>
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="ql-text-danger"
                    onClick={() => confirmDelete(location)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
              <span>
                {locationKindLabel[location.kind]}
                {location.description ? ` · ${location.description}` : ''}
              </span>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
