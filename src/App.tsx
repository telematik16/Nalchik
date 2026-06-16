import { useState, useCallback } from 'react';
import type { Step, ColumnMapping, ComparisonResult, ParsedFile } from './types';
import Step1Upload from './components/Step1Upload';
import Step2Mapping from './components/Step2Mapping';
import Step3Results from './components/Step3Results';

export interface AppState {
  planFile: ParsedFile | null;
  factFile: ParsedFile | null;
  mapping: ColumnMapping;
  result: ComparisonResult | null;
}

const initialMapping: ColumnMapping = {
  planPlateCol: '',
  planAddressCol: '',
  factPlateCol: '',
  factAddressCol: '',
};

const initialState: AppState = {
  planFile: null,
  factFile: null,
  mapping: initialMapping,
  result: null,
};

function App() {
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<AppState>(initialState);

  const goToStep = useCallback((s: Step) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const reset = () => {
    setStep(1);
    setState(initialState);
  };

  const steps: { num: Step; label: string; icon: string }[] = [
    { num: 1, label: 'Загрузка файлов', icon: '📁' },
    { num: 2, label: 'Настройка колонок', icon: '⚙️' },
    { num: 3, label: 'Результаты', icon: '📊' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200/50">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">Сверка маршрутов ТКО</h1>
              <p className="text-xs sm:text-sm text-slate-400 leading-tight">План vs Факт — автоматическое сравнение</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                onClick={reset}
                className="text-xs sm:text-sm text-slate-400 hover:text-slate-600 flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-50 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Начать заново</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Step Indicator */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-center">
            {steps.map((s, i) => (
              <div key={s.num} className="flex items-center">
                <button
                  onClick={() => {
                    // Can only go to steps that have been completed or current
                    if (s.num < step || (s.num === step)) {
                      goToStep(s.num);
                    }
                  }}
                  className={`flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 rounded-xl transition-all ${
                    step === s.num
                      ? 'bg-emerald-50 text-emerald-700'
                      : step > s.num
                      ? 'text-emerald-600 hover:bg-emerald-50/50 cursor-pointer'
                      : 'text-slate-300 cursor-default'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      step > s.num
                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                        : step === s.num
                        ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500/30'
                        : 'bg-slate-100 text-slate-300'
                    }`}
                  >
                    {step > s.num ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      s.num
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <div className={`text-sm font-semibold leading-tight ${step < s.num ? 'text-slate-300' : ''}`}>
                      {s.label}
                    </div>
                  </div>
                </button>
                {i < steps.length - 1 && (
                  <div className={`w-8 sm:w-16 lg:w-24 h-0.5 mx-1 rounded-full transition-all duration-500 ${
                    step > s.num ? 'bg-emerald-400' : 'bg-slate-100'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {step === 1 && (
          <Step1Upload
            state={state}
            setState={setState}
            onNext={() => goToStep(2)}
          />
        )}
        {step === 2 && (
          <Step2Mapping
            state={state}
            setState={setState}
            onNext={() => goToStep(3)}
            onBack={() => goToStep(1)}
          />
        )}
        {step === 3 && (
          <Step3Results
            state={state}
            onBack={() => goToStep(2)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs text-slate-300">Сверка маршрутов ТКО • План vs Факт</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
