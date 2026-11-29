import { Page, Button, Icon, Link, f7 } from 'framework7-react';
import { AppNavbar } from '../components/AppNavbar';
import { useGarden } from '../data/GardenContext';
import { plantKindLabel } from '../utils/garden';
import { showAppTabbar } from '../utils/tabbar';

function formatViDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function GardenPage() {
  const {
    plants,
    upcomingJobs,
    completedJobs,
    loading,
    error,
    refresh,
    completeJob,
    removeJob,
  } = useGarden();

  const runSafe = (action: () => Promise<void>, okText?: string) => {
    void (async () => {
      try {
        await action();
        if (okText) {
          f7.toast.show({ text: okText, position: 'center', closeTimeout: 1500 });
        }
      } catch (err) {
        f7.dialog.alert(err instanceof Error ? err.message : 'Không cập nhật được trên Supabase.');
      }
    })();
  };

  const confirmCompleteJob = (id: string, title: string) => {
    f7.dialog.confirm(`Xác nhận đã xong “${title}”?`, 'Hoàn thành', () => {
      runSafe(() => completeJob(id), 'Đã lưu vào lịch sử');
    });
  };

  const confirmRemoveJob = (id: string) => {
    f7.dialog.confirm('Xóa công việc này?', 'Xóa', () => {
      runSafe(() => removeJob(id));
    });
  };

  return (
    <Page name="garden" onPageBeforeIn={showAppTabbar} onPageAfterIn={showAppTabbar}>
      <AppNavbar
        slot="fixed"
        title="Chăm vườn"
        right={
          <Link
            href="/garden/plant/new/"
            iconOnly
            iconF7="plus"
            className="ql-nav-btn"
            aria-label="Thêm cây hoặc hoa"
          />
        }
      />

      <div className="ql-garden">
        {loading ? <p className="ql-page-intro">Đang tải từ Supabase…</p> : null}
        {error ? (
          <p className="ql-form-error">
            {error}{' '}
            <button type="button" className="ql-text-danger" onClick={() => void refresh()}>
              Thử lại
            </button>
          </p>
        ) : null}

        <header className="ql-garden-hero">
          <p className="ql-garden-hero__eyebrow">Vườn Nhà Cỏ</p>
          <h1 className="ql-garden-hero__title">Chăm cây, hoa & thảm cỏ</h1>
          <p className="ql-garden-hero__lead">
            Theo dõi tưới nước, lên lịch việc sắp làm và lưu lịch sử khi hoàn thành.
          </p>
          <div className="ql-garden-hero__actions">
            <Button fill round href="/garden/plant/new/">
              <Icon f7="plus" />
              &nbsp;Thêm cây / hoa
            </Button>
            <Button outline round href="/garden/job/new/">
              <Icon f7="calendar" />
              &nbsp;Tạo lịch
            </Button>
          </div>
        </header>

        <section className="ql-garden-schedule" aria-label="Lịch sắp tới">
          <div className="ql-garden-section__head">
            <h2>Tạo lịch</h2>
            <Link href="/garden/job/new/" className="ql-text-link">
              Thêm việc
            </Link>
          </div>

          {upcomingJobs.length === 0 ? (
            <div className="ql-garden-empty ql-garden-empty--soft">
              <p>Chưa có việc sắp tới — tạo lịch để nhớ việc cần làm trong thời gian tới.</p>
            </div>
          ) : (
            <ul className="ql-garden-job-list">
              {upcomingJobs.map((job) => (
                <li key={job.id} className="ql-garden-job">
                  <div className="ql-garden-job__head">
                    <div>
                      <p className="ql-garden-job__due">
                        <Icon f7="calendar" />
                        &nbsp;{formatViDate(job.dueAt)}
                      </p>
                      <h3>{job.title}</h3>
                    </div>
                  </div>
                  {job.detail ? <p className="ql-garden-job__detail">{job.detail}</p> : null}
                  <div className="ql-garden-job__actions">
                    <Button small round fill onClick={() => confirmCompleteJob(job.id, job.title)}>
                      Đã xong
                    </Button>
                    <Button small round outline onClick={() => confirmRemoveJob(job.id)}>
                      Xóa
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ql-garden-plants" aria-label="Cây và hoa">
          <div className="ql-garden-section__head">
            <h2>Cây & hoa</h2>
            <Link href="/garden/plant/new/" className="ql-text-link">
              Thêm
            </Link>
          </div>

          {plants.length === 0 ? (
            <div className="ql-garden-empty">
              <Icon f7="tree" />
              <strong>Chưa có cây / hoa</strong>
              <p>Thêm từng giống để nhắc tưới và lưu cách chăm.</p>
            </div>
          ) : (
            <ul className="ql-garden-plant-list">
              {plants.map((plant) => (
                <li key={plant.id} className="ql-garden-plant">
                  <Link href={`/garden/plant/${plant.id}/`} className="ql-garden-plant__link">
                    <div className="ql-garden-plant__head">
                      <div>
                        <p className="ql-garden-plant__kind">{plantKindLabel[plant.kind]}</p>
                        <h3>{plant.name}</h3>
                        <p className="ql-garden-plant__spot">{plant.spot}</p>
                      </div>
                      {plant.photoDataUrl ? (
                        <img
                          src={plant.photoDataUrl}
                          alt=""
                          className="ql-garden-plant__photo"
                        />
                      ) : null}
                    </div>
                    {plant.careTip ? (
                      <p className="ql-garden-plant__tip">{plant.careTip}</p>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ql-garden-history" aria-label="Lịch sử công việc">
          <div className="ql-garden-section__head">
            <h2>Lịch sử</h2>
            <span className="ql-garden-section__meta">
              {completedJobs.length === 0 ? 'Trống' : `${completedJobs.length} việc`}
            </span>
          </div>

          {completedJobs.length === 0 ? (
            <div className="ql-garden-empty ql-garden-empty--soft">
              <p>Việc đã xong sẽ hiện ở đây sau khi bạn bấm xác nhận.</p>
            </div>
          ) : (
            <ul className="ql-garden-job-list">
              {completedJobs.map((job) => (
                <li key={job.id} className="ql-garden-job ql-garden-job--done">
                  <div className="ql-garden-job__head">
                    <div>
                      <p className="ql-garden-job__due">
                        Xong {formatViDate(job.completedAt)}
                        {job.dueAt ? ` · Dự kiến ${formatViDate(job.dueAt)}` : ''}
                      </p>
                      <h3>{job.title}</h3>
                    </div>
                    <Icon f7="checkmark_alt_circle_fill" className="ql-garden-job__done-icon" />
                  </div>
                  {job.detail ? <p className="ql-garden-job__detail">{job.detail}</p> : null}
                  <button
                    type="button"
                    className="ql-text-danger"
                    onClick={() => confirmRemoveJob(job.id)}
                  >
                    Xóa khỏi lịch sử
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Page>
  );
}
