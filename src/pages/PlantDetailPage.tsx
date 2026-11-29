import { useMemo } from 'react';
import { Page, Button, Toolbar, Link, Icon, f7 } from 'framework7-react';
import type { Router } from 'framework7/types';
import { AppNavbar } from '../components/AppNavbar';
import { useGarden } from '../data/GardenContext';
import type { PlantCareEvent, PlantCareKind } from '../types/garden';
import {
  isWaterDue,
  nextWaterDate,
  plantCareKindLabel,
  plantKindLabel,
} from '../utils/garden';
import { hideAppTabbar } from '../utils/tabbar';

interface Props {
  f7route: Router.Route;
  f7router: Router.Router;
}

function formatViDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function careTitle(kind: PlantCareKind, action?: string) {
  if (kind === 'other' && action) return action;
  return plantCareKindLabel[kind];
}

function groupCareByDate(events: PlantCareEvent[]) {
  const groups: { date: string; events: PlantCareEvent[] }[] = [];
  for (const event of events) {
    const last = groups[groups.length - 1];
    if (last && last.date === event.at) {
      last.events.push(event);
    } else {
      groups.push({ date: event.at, events: [event] });
    }
  }
  return groups;
}

export function PlantDetailPage({ f7route, f7router }: Props) {
  const id = f7route.params.id ?? '';
  const {
    getPlantById,
    getPlantCareHistory,
    loading,
    removePlant,
    logPlantCare,
    removeCareEvent,
  } = useGarden();
  const plant = getPlantById(id);
  const history = getPlantCareHistory(id);
  const historyByDate = useMemo(() => groupCareByDate(history), [history]);

  const runCare = async (input: Parameters<typeof logPlantCare>[0], okText: string) => {
    try {
      await logPlantCare(input);
      f7.toast.show({ text: okText, position: 'center', closeTimeout: 1500 });
    } catch (err) {
      f7.dialog.alert(err instanceof Error ? err.message : 'Không lưu được trên Supabase.');
    }
  };

  const confirmDelete = () => {
    if (!plant) return;
    f7.dialog.confirm(`Xóa “${plant.name}” và toàn bộ lịch sử chăm sóc?`, 'Xóa cây/hoa', () => {
      void (async () => {
        try {
          await removePlant(plant.id);
          f7router.back('/garden/', { force: true });
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không xóa được trên Supabase.');
        }
      })();
    });
  };

  const logCare = (kind: PlantCareKind) => {
    if (!plant) return;
    const label = plantCareKindLabel[kind];

    if (kind === 'water') {
      f7.dialog.confirm(`Ghi nhận tưới “${plant.name}” hôm nay?`, 'Tưới nước', () => {
        void runCare({ plantId: plant.id, kind: 'water' }, 'Đã ghi tưới nước');
      });
      return;
    }

    if (kind === 'other') {
      f7.dialog.prompt('Việc đã làm là gì?', 'Khác', (action) => {
        const custom = action.trim();
        if (!custom) {
          f7.dialog.alert('Cần nhập tên việc.');
          return;
        }
        void runCare(
          { plantId: plant.id, kind: 'other', action: custom },
          `Đã ghi: ${custom}`,
        );
      });
      return;
    }

    f7.dialog.confirm(`Ghi nhận ${label.toLowerCase()} hôm nay?`, label, () => {
      f7.dialog.prompt('Ghi chú (tuỳ chọn)', label, (note) => {
        void runCare(
          {
            plantId: plant.id,
            kind,
            note: note.trim() || undefined,
          },
          `Đã ghi: ${label}`,
        );
      });
    });
  };

  const confirmRemoveEvent = (eventId: string) => {
    f7.dialog.confirm('Xóa mục này khỏi lịch sử?', 'Xóa', () => {
      void (async () => {
        try {
          await removeCareEvent(eventId);
        } catch (err) {
          f7.dialog.alert(err instanceof Error ? err.message : 'Không xóa được trên Supabase.');
        }
      })();
    });
  };

  if (loading && !plant) {
    return (
      <Page
        name="plant-loading"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Chi tiết" back backHref="/garden/" />
        <div className="ql-page-shell">
          <p className="ql-page-intro">Đang tải từ Supabase…</p>
        </div>
      </Page>
    );
  }

  if (!plant) {
    return (
      <Page
        name="plant-missing"
        onPageBeforeIn={hideAppTabbar}
        onPageAfterIn={hideAppTabbar}
      >
        <AppNavbar slot="fixed" title="Chi tiết" back backHref="/garden/" />
        <div className="ql-page-shell">
          <h1 className="ql-detail-title">Không tìm thấy</h1>
          <p className="ql-page-intro">Cây / hoa này đã bị xóa hoặc không tồn tại.</p>
          <Button fill round href="/garden/">
            Về chăm vườn
          </Button>
        </div>
      </Page>
    );
  }

  const due = isWaterDue(plant);
  const next = nextWaterDate(plant);

  return (
    <Page
      name="plant-detail"
      className="ql-form-page ql-form-page--tall"
      onPageBeforeIn={hideAppTabbar}
      onPageAfterIn={hideAppTabbar}
    >
      <AppNavbar
        slot="fixed"
        title="Chi tiết"
        back
        backHref="/garden/"
        right={
          <Link
            iconOnly
            iconF7="trash"
            className="ql-nav-btn ql-nav-btn--danger"
            aria-label="Xóa cây hoặc hoa"
            onClick={confirmDelete}
          />
        }
      />

      <Toolbar bottom slot="fixed" className="ql-form-toolbar">
        <Button
          fill
          large
          round
          className="ql-form-footer__btn"
          href={`/garden/plant/${plant.id}/edit/`}
        >
          Chỉnh sửa
        </Button>
      </Toolbar>

      <div className="ql-detail ql-plant-detail">
        {plant.photoDataUrl ? (
          <img src={plant.photoDataUrl} alt={plant.name} className="ql-detail-photo" />
        ) : null}

        <header className="ql-detail-head">
          <p className="ql-kicker">{plantKindLabel[plant.kind]}</p>
          <h1 className="ql-detail-title">{plant.name}</h1>
          <p className="ql-plant-detail__spot">{plant.spot}</p>
          <span className={`ql-chip ${due ? 'ql-chip--warn' : 'ql-chip--ok'}`}>
            {due ? 'Cần tưới' : 'Ổn'}
          </span>
        </header>

        <section className="ql-sheet" aria-label="Thông tin chăm sóc">
          <div className="ql-sheet__row">
            <span>Vị trí</span>
            <strong>{plant.spot}</strong>
          </div>
          <div className="ql-sheet__row">
            <span>Tưới mỗi</span>
            <strong>{plant.waterEveryDays} ngày</strong>
          </div>
          <div className="ql-sheet__row">
            <span>Tưới gần nhất</span>
            <strong className="ql-mono">{formatViDate(plant.lastWateredAt)}</strong>
          </div>
          <div className="ql-sheet__row">
            <span>Lần tưới tới</span>
            <strong className="ql-mono">{formatViDate(next)}</strong>
          </div>
          <div className="ql-sheet__row">
            <span>Cập nhật</span>
            <strong className="ql-mono">{formatViDate(plant.updatedAt)}</strong>
          </div>
          {plant.careTip ? (
            <div className="ql-sheet__row ql-sheet__row--stack">
              <span>Mẹo chăm sóc</span>
              <strong>{plant.careTip}</strong>
            </div>
          ) : null}
        </section>

        <section className="ql-plant-detail__actions" aria-label="Ghi nhận chăm sóc">
          <h2 className="ql-plant-detail__section-title">Ghi nhận</h2>
          <div className="ql-plant-detail__care-btns">
            <Button round outline small onClick={() => logCare('water')}>
              Tưới
            </Button>
            <Button round outline small onClick={() => logCare('fertilize')}>
              Bón phân
            </Button>
            <Button round outline small onClick={() => logCare('prune')}>
              Tỉa cành
            </Button>
            <Button round outline small onClick={() => logCare('other')}>
              Khác
            </Button>
          </div>
        </section>

        <section className="ql-plant-detail__history" aria-label="Lịch sử chăm sóc">
          <div className="ql-garden-section__head">
            <h2 className="ql-plant-detail__section-title">Lịch sử</h2>
            <span className="ql-garden-section__meta">
              {history.length === 0 ? 'Trống' : `${history.length} mục`}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="ql-garden-empty ql-garden-empty--soft">
              <p>Chưa có lịch sử — ghi nhận tưới, bón phân hoặc việc khác để lưu lại.</p>
            </div>
          ) : (
            <div className="ql-plant-history-groups">
              {historyByDate.map((group) => (
                <section key={group.date} className="ql-plant-history-group">
                  <h3 className="ql-plant-history-group__date">
                    <time dateTime={group.date}>{formatViDate(group.date)}</time>
                  </h3>
                  <ol className="ql-plant-timeline">
                    {group.events.map((event) => (
                      <li
                        key={event.id}
                        className="ql-plant-timeline__item"
                        data-kind={event.kind}
                      >
                        <div className="ql-plant-timeline__rail" aria-hidden>
                          <span className="ql-plant-timeline__dot" />
                        </div>
                        <div className="ql-plant-timeline__card">
                          <div className="ql-plant-timeline__body">
                            <p className="ql-plant-timeline__title">
                              {careTitle(event.kind, event.action)}
                            </p>
                            {event.note ? (
                              <p className="ql-plant-timeline__note">{event.note}</p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            className="ql-plant-timeline__delete"
                            aria-label="Xóa mục lịch sử"
                            onClick={() => confirmRemoveEvent(event.id)}
                          >
                            <Icon f7="trash" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </section>
      </div>
    </Page>
  );
}
