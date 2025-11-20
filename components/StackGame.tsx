import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { ArrowDown, ArrowUp, RefreshCcw, Trophy, Undo2 } from 'lucide-react';
import { BlockItem, GameState } from '../types';
import { Block } from './Block';

export const StackGame: React.FC = () => {
  const [level, setLevel] = useState<number>(1);
  const [gameState, setGameState] = useState<GameState>(GameState.PLAYING);
  
  const [targetSequence, setTargetSequence] = useState<BlockItem[]>([]);
  const [stack, setStack] = useState<BlockItem[]>([]);
  const [hand, setHand] = useState<BlockItem[]>([]);
  
  // History for Undo
  const [history, setHistory] = useState<{stack: BlockItem[], hand: BlockItem[]}[]>([]);
  
  // Generate a level
  const startNewLevel = useCallback(() => {
    setGameState(GameState.PLAYING);
    setStack([]);
    setHistory([]);
    
    // Increase difficulty based on level
    // Max 7 items to keep UI clean
    const itemCount = Math.min(3 + level, 7);
    
    // Generate distinct random numbers between 1-99
    const numbers: number[] = [];
    const used = new Set<number>();
    while(numbers.length < itemCount) {
        const num = Math.floor(Math.random() * 99) + 1;
        if(!used.has(num)) {
            used.add(num);
            numbers.push(num);
        }
    }
    
    // Target: Random permutation of the numbers
    const targetVals = [...numbers].sort(() => Math.random() - 0.5);

    // Hand: Another permutation, ensuring it is NOT identical to Target initially
    let handVals: number[];
    let isIdentical = true;
    let attempts = 0;
    
    do {
        handVals = [...numbers].sort(() => Math.random() - 0.5);
        // Check if arrays are identical
        isIdentical = handVals.every((val, i) => val === targetVals[i]);
        attempts++;
    } while (isIdentical && attempts < 20);

    // Create unique IDs for Framer Motion to track them
    const targetItems: BlockItem[] = targetVals.map((val, idx) => ({ 
      id: `target-${idx}-${val}`, 
      value: val 
    }));

    const handItems: BlockItem[] = handVals.map((val) => ({ 
      id: `block-${val}`, 
      value: val 
    }));

    setTargetSequence(targetItems);
    setHand(handItems);
  }, [level]);

  // Initial load & Level Change Handler
  useEffect(() => {
    startNewLevel();
  }, [startNewLevel]);

  // Check Win Condition
  useEffect(() => {
    if (hand.length === targetSequence.length && stack.length === 0) {
      const isWin = hand.every((block, index) => block.value === targetSequence[index].value);
      if (isWin) {
        setGameState(GameState.WON);
      }
    }
  }, [hand, stack, targetSequence]);

  // Undo Functionality
  const handleUndo = () => {
    if (history.length === 0 || gameState === GameState.WON) return;
    
    const previousState = history[history.length - 1];
    setStack(previousState.stack);
    setHand(previousState.hand);
    setHistory(prev => prev.slice(0, -1));
  };

  // PUSH: Hand -> Stack
  const handlePush = (block: BlockItem) => {
    if (gameState === GameState.WON) return;
    
    // Enforce "Rightmost only" rule (Index 0 in RTL context)
    if (hand.length > 0 && hand[0].id !== block.id) return;
    
    // Save state to history before mutating
    setHistory(prev => [...prev, { stack: [...stack], hand: [...hand] }]);
    
    // Remove from hand
    setHand((prev) => prev.filter((b) => b.id !== block.id));
    // Add to stack (LIFO - moves to end of array, visually top)
    setStack((prev) => [...prev, block]);
  };

  // POP: Stack -> Hand
  const handlePop = () => {
    if (stack.length === 0 || gameState === GameState.WON) return;

    const topBlock = stack[stack.length - 1];
    
    // Save state to history before mutating
    setHistory(prev => [...prev, { stack: [...stack], hand: [...hand] }]);

    // Remove from stack
    setStack((prev) => prev.slice(0, -1));
    // Add to hand (Append to end)
    setHand((prev) => [...prev, topBlock]);
  };

  return (
    <LayoutGroup>
      <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-6 border border-slate-700 shadow-2xl">
        
        {/* --- Header / Level Info --- */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-2 space-x-reverse">
            <span className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-sm font-semibold">
              مستوى {level}
            </span>
          </div>
          <div className="flex gap-2">
            <button 
                onClick={handleUndo}
                disabled={history.length === 0}
                className={`p-2 rounded-full transition-colors ${history.length === 0 ? 'text-slate-600 cursor-not-allowed' : 'hover:bg-slate-700 text-slate-400'}`}
                title="تراجع"
            >
                <Undo2 size={20} />
            </button>
            <button 
                onClick={startNewLevel}
                className="p-2 rounded-full hover:bg-slate-700 text-slate-400 transition-colors"
                title="إعادة تعيين"
            >
                <RefreshCcw size={20} />
            </button>
          </div>
        </div>

        {/* --- Target Area (Top) --- */}
        <div className="mb-8">
          <h3 className="text-slate-400 text-sm font-bold mb-3 text-center uppercase tracking-wider">
            الهدف (Target)
          </h3>
          <div className="flex justify-center gap-3 p-4 bg-slate-900/50 rounded-xl border border-slate-700/50 flex-wrap">
            {targetSequence.map((item) => (
              <Block key={item.id} item={item} isTarget disabled />
            ))}
          </div>
        </div>

        {/* --- Stack Area (Middle) --- */}
        <div className="flex flex-col items-center justify-center mb-8 min-h-[280px]">
          <div className="relative">
            {/* Stack Container Visualization */}
            <div 
              onClick={handlePop}
              className={`
                w-24 md:w-28 h-72 
                border-b-4 border-l-4 border-r-4 border-slate-600 rounded-b-xl 
                bg-slate-900/30
                flex flex-col-reverse items-center justify-start pb-2 gap-2
                transition-colors duration-300
                ${stack.length > 0 ? 'cursor-pointer hover:border-indigo-500 hover:bg-slate-800/50' : ''}
              `}
            >
              <AnimatePresence>
                {stack.map((block) => (
                  <motion.div
                    key={block.id}
                    layoutId={block.id}
                    initial={{ opacity: 0, y: -50, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.8 }}
                    className="w-20 h-14 md:w-24 md:h-14 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md border-b-4 border-indigo-800 shrink-0"
                  >
                    {block.value}
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {/* Placeholder Text if Empty */}
              {stack.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-slate-600 pointer-events-none">
                  <span className="text-xs font-mono rotate-90 whitespace-nowrap">STACK EMPTY</span>
                </div>
              )}
            </div>
            
            {/* Label */}
            <div className="absolute top-0 -right-24 md:-right-32 h-full flex flex-col justify-center text-xs text-slate-500 space-y-2">
               <div className="flex items-center gap-2">
                 <ArrowUp size={16} />
                 <span>Pop (إخراج)</span>
               </div>
               <div className="text-slate-600 text-[10px] leading-tight w-20">
                 اضغط على المستطيل لإخراج العنصر العلوي
               </div>
            </div>
          </div>
        </div>

        {/* --- Hand Area (Bottom) --- */}
        <div>
          <div className="flex items-center justify-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase">
             <ArrowDown size={16} />
             <h3>الأرقام المتاحة (Push)</h3>
          </div>
          
          <div className="flex flex-wrap justify-center gap-3 min-h-[90px]">
            {hand.map((item, index) => {
              // In RTL layout, the first element (index 0) appears on the right.
              const isNext = index === 0;
              
              return (
                <Block 
                  key={item.id} 
                  item={item} 
                  onClick={() => handlePush(item)}
                  disabled={!isNext}
                  isActive={isNext}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* --- Win Modal --- */}
      <AnimatePresence>
        {gameState === GameState.WON && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-800 border border-indigo-500 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/50">
                <Trophy className="text-white w-10 h-10" />
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-2">أحسنت!</h2>
              <p className="text-slate-300 mb-8">
                لقد قمت بترتيب المصفوفة بنجاح باستخدام هيكلية المكدس.
              </p>
              
              <button
                onClick={() => {
                  setLevel(l => l + 1);
                  // useEffect will trigger startNewLevel
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95"
              >
                المستوى التالي
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
};