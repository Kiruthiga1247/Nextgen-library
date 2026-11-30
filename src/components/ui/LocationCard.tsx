import { MapPin, Hash, Layers, BookMarked } from 'lucide-react';
import { AvailabilityBadge } from './AvailabilityBadge';
import type { BookCopy } from '../../types';

interface LocationCardProps {
  copy: BookCopy;
  index?: number;
}

export function LocationCard({ copy, index }: LocationCardProps) {
  return (
    <div className="card p-4 hover:border-[#4657E8]/40 transition-all duration-200">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
            <BookMarked size={14} className="text-[#4657E8]" />
          </div>
          <div>
            <span className="font-mono font-bold text-[#171A2E] text-sm block leading-tight">
              {copy.accessionNumber}
            </span>
            {index !== undefined && (
              <span className="text-[11px] text-[#72758C]">Copy #{index + 1}</span>
            )}
          </div>
        </div>
        <AvailabilityBadge status={copy.status} />
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <LocationItem
          icon={<MapPin size={12} />}
          label="Rack"
          value={copy.rackId}
        />
        <LocationItem
          icon={<Layers size={12} />}
          label="Row"
          value={copy.rowNumber}
        />
        <LocationItem
          icon={<Hash size={12} />}
          label="Shelf"
          value={copy.shelfId}
        />
      </div>

      {copy.condition && (
        <p className="text-xs text-[#72758C] flex items-center gap-1">
          <span>Condition:</span>
          <span className="font-medium text-[#171A2E]">{copy.condition}</span>
        </p>
      )}

      {copy.notes && (
        <p className="text-xs text-[#72758C] mt-1 italic">{copy.notes}</p>
      )}
    </div>
  );
}

function LocationItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-[#EEF0FF]/60 border border-primary-100 rounded-xl p-2.5 text-center">
      <div className="flex items-center justify-center gap-1 text-[#72758C] mb-1">
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <span className="font-mono font-bold text-[#171B4D] text-sm">{value}</span>
    </div>
  );
}
