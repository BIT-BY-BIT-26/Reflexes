import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, size = 'sm', interactive = false, onChange }) {
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  const sizeClasses = size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div className="flex items-center gap-1">
      {stars.map((val) => {
        const isFilled = val <= rating;
        return (
          <button
            key={val}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange && onChange(val)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
          >
            <Star
              className={`${sizeClasses} ${
                isFilled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-600 fill-slate-800'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

