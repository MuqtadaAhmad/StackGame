import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { BlockItem } from '../types';

interface BlockProps {
  item: BlockItem;
  onClick?: () => void;
  disabled?: boolean;
  isTarget?: boolean;
  isActive?: boolean;
}

export const Block: React.FC<BlockProps> = ({ item, onClick, disabled, isTarget = false, isActive = false }) => {
  return (
    <div className="relative flex flex-col items-center">
       {/* Active Indicator Arrow */}
       {isActive && (
        <motion.div
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -8, opacity: 1 }}
          transition={{ 
            y: { repeat: Infinity, repeatType: "reverse", duration: 0.6 },
            opacity: { duration: 0.2 }
          }}
          className="absolute -top-8 text-emerald-400"
        >
          <ArrowUp size={24} strokeWidth={3} />
        </motion.div>
      )}

      <motion.div
        layoutId={item.id}
        initial={false}
        onClick={!disabled ? onClick : undefined}
        whileHover={!disabled && !isTarget ? { scale: 1.05 } : {}}
        whileTap={!disabled && !isTarget ? { scale: 0.95 } : {}}
        className={`
          relative flex items-center justify-center 
          w-16 h-16 md:w-20 md:h-20 rounded-xl shadow-lg 
          text-2xl md:text-3xl font-bold select-none
          transition-all duration-200
          ${isTarget 
            ? 'bg-slate-800 border-2 border-dashed border-slate-600 text-slate-400' 
            : isActive
              ? 'bg-indigo-600 text-white border-b-4 border-indigo-800 hover:bg-indigo-500 cursor-pointer ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-900 z-10'
              : disabled 
                ? 'bg-slate-800 text-slate-500 border-b-4 border-slate-700 opacity-60' 
                : 'bg-indigo-600 text-white border-b-4 border-indigo-800 hover:bg-indigo-500 cursor-pointer active:border-b-0 active:mt-1'
          }
        `}
      >
        {item.value}
      </motion.div>
    </div>
  );
};