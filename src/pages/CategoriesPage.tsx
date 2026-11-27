import { FormEvent, useState } from 'react';
import { Page, List, ListInput, Button, Toolbar, f7 } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { useCatalog } from '../data/CatalogContext';
import type { Category } from '../types/catalog';
import { hideAppTabbar, showAppTabbar } from '../utils/tabbar';

export function CategoriesPage() {
  const {
    categories,
    loading,
    error,
    refresh,
    createCategory,
    updateCategoryById,
    removeCategory,
  } = useCatalog();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFormError('');
  };

  const startEdit = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setDescription(category.description);
    setFormError('');
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Nhập tên danh mục.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await updateCategoryById(editing.id, {
          name: trimmed,
          description,
          sortOrder: editing.sortOrder,
        });
      } else {
        await createCategory({
          name: trimmed,
          description,
          sortOrder: (categories[categories.length - 1]?.sortOrder ?? 0) + 10,
        });
      }
      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Không lưu được danh mục.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (category: Category) => {
    f7.dialog.confirm(`Xóa danh mục “${category.name}”?`, 'Xóa danh mục', () => {
      void (async () => {
        try {
          await removeCategory(category.id);
          if (editing?.id === category.id) resetForm();
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không xóa được.');
        }
      })();
    });
  };

  return (
    <Page
      name="categories"
      className="ql-form-page"
      onPageBeforeIn={hideAppTabbar}
      onPageBeforeOut={showAppTabbar}
      onPageBeforeRemove={showAppTabbar}
    >
      <AppNavbar title="Danh mục" back backHref="/stats/" />

      <Toolbar bottom className="ql-form-toolbar">
        <Button fill large round className="ql-form-footer__btn" disabled={saving} onClick={() => {
          const formEl = document.getElementById('category-form') as HTMLFormElement | null;
          formEl?.requestSubmit();
        }}>
          {saving ? 'Đang lưu…' : editing ? 'Cập nhật' : 'Thêm danh mục'}
        </Button>
      </Toolbar>

      <div className="ql-page-shell">
        <p className="ql-page-intro">Quản lý danh mục dùng khi thêm / sửa thiết bị.</p>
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

      <form id="category-form" className="ql-form" onSubmit={(e) => void onSubmit(e)}>
        <List className="ql-form-list">
          <ListInput
            label="Tên danh mục *"
            type="text"
            placeholder="VD: Dụng cụ điện"
            value={name}
            onInput={(e) => setName((e.target as HTMLInputElement).value)}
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
            Đang sửa: <strong>{editing.name}</strong>{' '}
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
          {categories.length} mục
        </span>
      </div>

      <div className="ql-sheet">
        {categories.length === 0 ? (
          <div className="ql-sheet__row">
            <span>Chưa có danh mục</span>
          </div>
        ) : (
          categories.map((category) => (
            <div key={category.id} className="ql-sheet__row ql-sheet__row--stack">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                <strong>{category.name}</strong>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="button" className="ql-text-link" onClick={() => startEdit(category)}>
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="ql-text-danger"
                    onClick={() => confirmDelete(category)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
              {category.description ? <span>{category.description}</span> : null}
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
