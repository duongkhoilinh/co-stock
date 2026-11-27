import type { InventoryItem } from '../types/inventory';
import {
  availabilityChipClass,
  conditionChipClass,
  conditionLabel,
} from '../utils/labels';

/** One clear status for list rows — borrow wins over condition. */
export function ItemStatusRow({ item }: { item: InventoryItem }) {
  if (item.availability === 'borrowed') {
    return (
      <div className="ql-chip-row">
        <span className={availabilityChipClass('borrowed')}>
          {item.borrowedBy ? `Mượn: ${item.borrowedBy}` : 'Đang cho mượn'}
        </span>
      </div>
    );
  }

  return (
    <div className="ql-chip-row">
      <span className={conditionChipClass(item.condition)}>{conditionLabel[item.condition]}</span>
      <span className="ql-chip ql-chip--neutral">Sẵn sàng</span>
    </div>
  );
}

export function StatusBadge({
  condition,
}: {
  condition: InventoryItem['condition'];
}) {
  return <span className={conditionChipClass(condition)}>{conditionLabel[condition]}</span>;
}

export function ItemStatusRowDetail({ item }: { item: InventoryItem }) {
  return (
    <div className="ql-chip-row">
      <StatusBadge condition={item.condition} />
      <span className={availabilityChipClass(item.availability)}>
        {item.availability === 'borrowed' && item.borrowedBy
          ? `Mượn: ${item.borrowedBy}`
          : 'Sẵn sàng'}
      </span>
    </div>
  );
}
