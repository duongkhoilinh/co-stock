import { Link } from 'framework7-react';
import type { InventoryItem } from '../types/inventory';
import { conditionLabel } from '../utils/labels';
import { EmptyState } from './EmptyState';

interface ItemListProps {
  items: InventoryItem[];
  emptyTitle?: string;
  emptyDescription?: string;
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function markClass(item: InventoryItem) {
  if (item.availability === 'borrowed') return 'ql-item__mark ql-item__mark--borrow';
  if (item.condition === 'broken') return 'ql-item__mark ql-item__mark--danger';
  if (item.condition === 'needs_care') return 'ql-item__mark ql-item__mark--warn';
  return 'ql-item__mark';
}

function asideSub(item: InventoryItem) {
  if (item.availability === 'borrowed') {
    return { text: item.borrowedBy ? `Mượn: ${item.borrowedBy}` : 'Đang mượn', className: 'ql-item__aside-sub ql-item__aside-sub--borrow' };
  }
  if (item.condition === 'needs_care' || item.condition === 'broken') {
    return { text: conditionLabel[item.condition], className: 'ql-item__aside-sub ql-item__aside-sub--warn' };
  }
  return { text: 'Sẵn sàng', className: 'ql-item__aside-sub ql-item__aside-sub--ok' };
}

export function ItemList({
  items,
  emptyTitle = 'Chưa có đồ',
  emptyDescription = 'Thêm thiết bị hoặc dụng cụ để bắt đầu theo dõi.',
}: ItemListProps) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="ql-item-stack">
      {items.map((item) => {
        const status = asideSub(item);
        return (
          <Link
            key={item.id}
            href={`/item/${item.id}/`}
            className={`ql-item${item.availability === 'borrowed' ? ' ql-item--borrowed' : ''}`}
          >
            {item.photoDataUrl ? (
              <img src={item.photoDataUrl} alt="" className="ql-item__photo" />
            ) : (
              <div className={markClass(item)} aria-hidden>
                {initials(item.name)}
              </div>
            )}
            <div className="ql-item__body">
              <h2 className="ql-item__title">{item.name}</h2>
              <p className="ql-item__meta">{item.locationLabel}</p>
            </div>
            <div className="ql-item__aside">
              <p className="ql-item__aside-value">
                {item.quantity} {item.unit}
              </p>
              <p className={status.className}>{status.text}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
