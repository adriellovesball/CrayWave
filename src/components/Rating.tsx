import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface RatingProps {
  value?: number;
  onChange: (rating: number) => void;
  className?: string;
}

export const Rating: React.FC<RatingProps> = ({ value = 0, onChange, className }) => {
  const [hovered, setHovered] = React.useState<number | null>(null);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.button
          key={star}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onChange(star)}
          className="p-1 focus:outline-none group"
        >
          <Star 
            className={cn(
              "w-5 h-5 transition-colors cursor-pointer",
              (hovered || value) >= star 
                ? "text-[var(--accent)] fill-[var(--accent)]" 
                : "opacity-30 group-hover:opacity-50"
            )}
            style={!((hovered || value) >= star) ? { color: 'var(--text-tertiary)' } : {}}
          />
        </motion.button>
      ))}
    </div>
  );
};
