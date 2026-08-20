import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  readOnly?: boolean;
}

export default function StarRating({ value, onChange, size = 28, readOnly = false }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(star)}
            className={`${readOnly ? 'cursor-default' : 'cursor-pointer'} star-3d ${!readOnly ? 'hover:scale-110' : ''}`}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              size={size}
              strokeWidth={1.5}
              className={filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-slate-300'}
              style={filled ? { filter: 'drop-shadow(0 1px 3px rgba(245,158,11,0.45))' } : undefined}
            />
          </button>
        );
      })}
    </div>
  );
}
