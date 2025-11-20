import React from 'react';
import { StackGame } from './components/StackGame';

const App: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-slate-100 p-4">
      <header className="w-full max-w-3xl mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-indigo-400 mb-2">
          محاكي المكدس (Stack)
        </h1>
        <p className="text-slate-400 text-lg">
          رتب الأرقام في الأسفل لتطابق الهدف في الأعلى باستخدام عمليات Stack
        </p>
      </header>
      
      <main className="w-full max-w-md md:max-w-2xl">
        <StackGame />
      </main>

      <footer className="mt-12 text-slate-500 text-sm">
        تحدي علوم الحاسوب - هياكل البيانات
      </footer>
    </div>
  );
};

export default App;