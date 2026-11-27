import { Page, Button, Icon, Link, f7 } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { useGarden } from '../data/GardenContext';
import type { PlantKind } from '../types/garden';
import {
  isMowDue,
  isWaterDue,
  nextMowDate,
  nextWaterDate,
  plantKindLabel,
} from '../utils/garden';
import { showAppTabbar } from '../utils/tabbar';

const KIND_OPTIONS: { value: PlantKind; label: string }[] = [
  { value: 'flower', label: 'Hoa' },
  { value: 'tree', label: 'Cây' },
  { value: 'herb', label: 'Rau / thảo' },
  { value: 'lawn', label: 'Thảm cỏ' },
  { value: 'other', label: 'Khác' },
];

export function GardenPage() {
  const {
    plants,
    notes,
    mow,
    todayTasks,
    addPlant,
    removePlant,
    markWatered,
    addNote,
    removeNote,
    updateMow,
    markMowed,
  } = useGarden();

  const dueCount = todayTasks.length;
  const mowDue = isMowDue(mow);
  const nextMow = nextMowDate(mow);

  const askAddPlant = () => {
    f7.dialog.prompt('Tên cây / hoa', 'Thêm vào vườn', (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        f7.dialog.alert('Cần nhập tên.');
        return;
      }
      f7.dialog
        .create({
          title: 'Loại',
          buttons: KIND_OPTIONS.map((opt) => ({
            text: opt.label,
            onClick: () => {
              f7.dialog.prompt('Vị trí trong vườn (vd: Sân sau)', 'Vị trí', (spot) => {
                f7.dialog.prompt(
                  'Tưới mỗi mấy ngày?',
                  'Chu kỳ tưới',
                  (daysRaw) => {
                    const days = Math.max(1, Number(daysRaw) || 2);
                    f7.dialog.prompt('Mẹo chăm sóc (tuỳ chọn)', 'Ghi chú nhanh', (tip) => {
                      addPlant({
                        name: trimmed,
                        kind: opt.value,
                        spot: spot.trim() || 'Vườn nhà',
                        waterEveryDays: days,
                        careTip: tip.trim() || undefined,
                      });
                      f7.toast.show({
                        text: `Đã thêm “${trimmed}”`,
                        position: 'center',
                        closeTimeout: 1800,
                      });
                    });
                  },
                  undefined,
                  '2',
                );
              });
            },
          })),
          verticalButtons: true,
        })
        .open();
    });
  };

  const askAddNote = () => {
    f7.dialog.prompt('Tiêu đề ghi chú', 'Note chăm vườn', (title) => {
      const t = title.trim();
      if (!t) {
        f7.dialog.alert('Cần tiêu đề.');
        return;
      }
      f7.dialog.prompt('Nội dung — chăm hoa/cây thế nào?', 'Chi tiết', (body) => {
        const b = body.trim();
        if (!b) {
          f7.dialog.alert('Cần nội dung.');
          return;
        }
        addNote({ title: t, body: b });
        f7.toast.show({ text: 'Đã lưu ghi chú', position: 'center', closeTimeout: 1600 });
      });
    });
  };

  const askEditMowInterval = () => {
    f7.dialog.prompt(
      'Cắt cỏ mỗi mấy ngày?',
      'Lịch cắt cỏ',
      (raw) => {
        const everyDays = Math.max(1, Number(raw) || mow.everyDays);
        updateMow({ everyDays });
      },
      undefined,
      String(mow.everyDays),
    );
  };

  const confirmRemovePlant = (id: string, name: string) => {
    f7.dialog.confirm(`Xóa “${name}” khỏi danh sách chăm sóc?`, 'Xóa cây/hoa', () => {
      removePlant(id);
    });
  };

  const confirmRemoveNote = (id: string) => {
    f7.dialog.confirm('Xóa ghi chú này?', 'Xóa', () => removeNote(id));
  };

  return (
    <Page name="garden" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <AppNavbar
        slot="fixed"
        title="Chăm vườn"
        right={
          <Link
            iconOnly
            iconF7="plus"
            className="ql-nav-btn"
            aria-label="Thêm cây hoặc hoa"
            onClick={askAddPlant}
          />
        }
      />

      <div className="ql-garden">
        <header className="ql-garden-hero">
          <p className="ql-garden-hero__eyebrow">Vườn Nhà Cỏ</p>
          <h1 className="ql-garden-hero__title">Chăm cây, hoa & thảm cỏ</h1>
          <p className="ql-garden-hero__lead">
            Theo dõi tưới nước, lịch cắt cỏ và ghi chú cách chăm từng giống.
          </p>
          <div className="ql-garden-hero__actions">
            <Button fill round onClick={askAddPlant}>
              <Icon f7="plus" />
              &nbsp;Thêm cây / hoa
            </Button>
            <Button outline round onClick={askAddNote}>
              <Icon f7="square_pencil" />
              &nbsp;Ghi chú
            </Button>
          </div>
        </header>

        <section className="ql-garden-today" aria-label="Việc hôm nay">
          <div className="ql-garden-section__head">
            <h2>Hôm nay</h2>
            <span className="ql-garden-section__meta">
              {dueCount === 0 ? 'Ổn rồi' : `${dueCount} việc`}
            </span>
          </div>

          {dueCount === 0 ? (
            <div className="ql-garden-empty ql-garden-empty--soft">
              <Icon f7="checkmark_seal_fill" />
              <p>Không việc đến hạn — vườn đang ổn.</p>
            </div>
          ) : (
            <ul className="ql-garden-task-list">
              {todayTasks.map((task) => (
                <li key={task.id} className="ql-garden-task">
                  <div className="ql-garden-task__icon" data-kind={task.kind} aria-hidden>
                    <Icon
                      f7={
                        task.kind === 'mow'
                          ? 'scissors'
                          : task.kind === 'water'
                            ? 'drop_fill'
                            : 'leaf_fill'
                      }
                    />
                  </div>
                  <div className="ql-garden-task__copy">
                    <strong>{task.title}</strong>
                    <span>{task.subtitle}</span>
                  </div>
                  {task.kind === 'mow' ? (
                    <Button small round fill onClick={markMowed}>
                      Xong
                    </Button>
                  ) : task.plantId ? (
                    <Button small round fill onClick={() => markWatered(task.plantId!)}>
                      Đã tưới
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`ql-garden-mow${mowDue ? ' is-due' : ''}`} aria-label="Lịch cắt cỏ">
          <div className="ql-garden-mow__top">
            <div>
              <p className="ql-garden-mow__label">Lịch cắt cỏ</p>
              <h3 className="ql-garden-mow__title">{mowDue ? 'Đến hạn cắt' : 'Sắp tới'}</h3>
            </div>
            <button type="button" className="ql-garden-mow__badge" onClick={askEditMowInterval}>
              mỗi {mow.everyDays} ngày
            </button>
          </div>
          <dl className="ql-garden-mow__meta">
            <div>
              <dt>Lần trước</dt>
              <dd className="ql-mono">{mow.lastMowedAt ?? '—'}</dd>
            </div>
            <div>
              <dt>Lần tới</dt>
              <dd className="ql-mono">{nextMow}</dd>
            </div>
          </dl>
          {mow.note ? <p className="ql-garden-mow__note">{mow.note}</p> : null}
          <div className="ql-garden-mow__actions">
            <Button fill round large onClick={markMowed}>
              Đánh dấu đã cắt
            </Button>
          </div>
        </section>

        <section className="ql-garden-plants" aria-label="Cây và hoa">
          <div className="ql-garden-section__head">
            <h2>Cây & hoa</h2>
            <button type="button" className="ql-text-link" onClick={askAddPlant}>
              Thêm
            </button>
          </div>

          {plants.length === 0 ? (
            <div className="ql-garden-empty">
              <Icon f7="tree" />
              <strong>Chưa có cây / hoa</strong>
              <p>Thêm từng giống để nhắc tưới và lưu cách chăm.</p>
            </div>
          ) : (
            <ul className="ql-garden-plant-list">
              {plants.map((plant) => {
                const due = isWaterDue(plant);
                const next = nextWaterDate(plant);
                return (
                  <li key={plant.id} className={`ql-garden-plant${due ? ' is-due' : ''}`}>
                    <div className="ql-garden-plant__head">
                      <div>
                        <p className="ql-garden-plant__kind">{plantKindLabel[plant.kind]}</p>
                        <h3>{plant.name}</h3>
                        <p className="ql-garden-plant__spot">{plant.spot}</p>
                      </div>
                      <span className={`ql-chip ${due ? 'ql-chip--warn' : 'ql-chip--ok'}`}>
                        {due ? 'Cần tưới' : 'Ổn'}
                      </span>
                    </div>
                    <div className="ql-garden-plant__stats">
                      <span>
                        Tưới mỗi <strong>{plant.waterEveryDays} ngày</strong>
                      </span>
                      <span className="ql-mono">Lần tới {next ?? '—'}</span>
                    </div>
                    {plant.careTip ? <p className="ql-garden-plant__tip">{plant.careTip}</p> : null}
                    <div className="ql-garden-plant__actions">
                      <Button small round fill onClick={() => markWatered(plant.id)}>
                        Đã tưới
                      </Button>
                      <Button
                        small
                        round
                        outline
                        onClick={() => confirmRemovePlant(plant.id, plant.name)}
                      >
                        Xóa
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="ql-garden-notes" aria-label="Ghi chú chăm sóc">
          <div className="ql-garden-section__head">
            <h2>Ghi chú chăm sóc</h2>
            <button type="button" className="ql-text-link" onClick={askAddNote}>
              Viết note
            </button>
          </div>

          {notes.length === 0 ? (
            <div className="ql-garden-empty ql-garden-empty--soft">
              <p>Chưa có note — ghi lại cách chăm từng loại hoa/cây để lần sau khỏi quên.</p>
            </div>
          ) : (
            <ul className="ql-garden-note-list">
              {notes.map((note) => {
                const linked = note.plantId
                  ? plants.find((plant) => plant.id === note.plantId)
                  : undefined;
                return (
                  <li key={note.id} className="ql-garden-note">
                    <div className="ql-garden-note__head">
                      <h3>{note.title}</h3>
                      <time className="ql-mono" dateTime={note.createdAt}>
                        {note.createdAt}
                      </time>
                    </div>
                    {linked ? <p className="ql-garden-note__plant">{linked.name}</p> : null}
                    <p className="ql-garden-note__body">{note.body}</p>
                    <button
                      type="button"
                      className="ql-text-danger"
                      onClick={() => confirmRemoveNote(note.id)}
                    >
                      Xóa note
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </Page>
  );
}
