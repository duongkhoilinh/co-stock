import { FormEvent, useState } from 'react';
import { Page, List, ListInput, Link, Icon, f7 } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { useCatalog } from '../data/CatalogContext';
import type { Category } from '../types/catalog';
import { hideAppTabbar } from '../utils/tabbar';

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
    document.getElementById('category-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      f7.toast.show({
        text: editing ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục',
        position: 'center',
        closeTimeout: 1600,
      });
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

  const canSave = Boolean(name.trim()) && !saving;

  return (
    <Page
      name="categories"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar
        slot="fixed"
        title="Danh mục"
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
              aria-label={editing ? 'Cập nhật danh mục' : 'Thêm danh mục'}
              onClick={() => {
                if (!canSave) return;
                const formEl = document.getElementById('category-form') as HTMLFormElement | null;
                formEl?.requestSubmit();
              }}
            />
          </>
        }
      />

      <div className="ql-manage">
        <p className="ql-page-intro">Dùng khi thêm / sửa thiết bị.</p>
        {loading ? <p className="ql-page-intro">Đang tải…</p> : null}
        {error ? (
          <p className="ql-form-error">
            {error}{' '}
            <button type="button" className="ql-text-danger" onClick={() => void refresh()}>
              Thử lại
            </button>
          </p>
        ) : null}

        <form id="category-form" className="ql-manage-form" onSubmit={(e) => void onSubmit(e)}>
          <div className="ql-manage-form__head">
            <Icon f7={editing ? 'pencil' : 'folder_badge_plus'} />
            <div>
              <strong>{editing ? 'Sửa danh mục' : 'Thêm danh mục'}</strong>
              {editing ? <span>{editing.name}</span> : <span>Nhập tên rồi bấm ✓ trên header</span>}
            </div>
          </div>
          <List className="ql-form-list">
            <ListInput
              label="Tên *"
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
          {formError ? <p className="ql-form-error">{formError}</p> : null}
        </form>

        <div className="ql-manage-list-head">
          <h2>Danh sách</h2>
          <span>{categories.length}</span>
        </div>

        {categories.length === 0 ? (
          <div className="ql-manage-empty">
            <Icon f7="folder" />
            <p>Chưa có danh mục</p>
          </div>
        ) : (
          <ul className="ql-manage-list">
            {categories.map((category) => (
              <li
                key={category.id}
                className={`ql-manage-item${editing?.id === category.id ? ' is-active' : ''}`}
              >
                <div className="ql-manage-item__icon" aria-hidden>
                  <Icon f7="folder_fill" />
                </div>
                <div className="ql-manage-item__body">
                  <strong>{category.name}</strong>
                  {category.description ? <span>{category.description}</span> : null}
                </div>
                <div className="ql-manage-item__actions">
                  <button
                    type="button"
                    className="ql-icon-action"
                    aria-label={`Sửa ${category.name}`}
                    onClick={() => startEdit(category)}
                  >
                    <Icon f7="pencil" />
                  </button>
                  <button
                    type="button"
                    className="ql-icon-action ql-icon-action--danger"
                    aria-label={`Xóa ${category.name}`}
                    onClick={() => confirmDelete(category)}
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
