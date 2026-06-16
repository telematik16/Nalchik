import { useEffect } from 'react';
import type { AppState } from '../App';
import { compareData, autoDetectColumns } from '../utils/dataProcessing';

interface Props {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onNext: () => void;
  onBack: () => void;
}

function Step2Mapping({ state, setState, onNext, onBack }: Props) {
  const { mapping } = state;
  const planHeaders = state.planFile?.headers ?? [];
  const factHeaders = state.factFile?.headers ?? [];
  const planData = state.planFile?.data ?? [];
  const factData = state.factFile?.data ?? [];

  // Auto-detect columns on mount
  useEffect(() => {
    const planAuto = autoDetectColumns(planHeaders);
    const factAuto = autoDetectColumns(factHeaders);

    setState((prev) => ({
      ...prev,
      mapping: {
        planPlateCol: planAuto.plateCol || prev.mapping.planPlateCol,
        planAddressCol: planAuto.addressCol || prev.mapping.planAddressCol,
        factPlateCol: factAuto.plateCol || prev.mapping.factPlateCol,
        factAddressCol: factAuto.addressCol || prev.mapping.factAddressCol,
      },
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateMapping = (field: keyof typeof mapping, value: string) => {
    setState((prev) => ({
      ...prev,
      mapping: { ...prev.mapping, [field]: value },
      result: null,
    }));
  };

  const allSelected =
    mapping.planPlateCol &&
    mapping.planAddressCol &&
    mapping.factPlateCol &&
    mapping.factAddressCol;

  const handleCompare = () => {
    const result = compareData(planData, factData, mapping);
    setState((prev) => ({ ...prev, result }));
    onNext();
  };

  const redoAutoDetect = (type: 'plan' | 'fact') => {
    const headers = type === 'plan' ? planHeaders : factHeaders;
    const auto = autoDetectColumns(headers);
    if (type === 'plan') {
      setState((prev) => ({
        ...prev,
        mapping: {
          ...prev.mapping,
          planPlateCol: auto.plateCol || prev.mapping.planPlateCol,
          planAddressCol: auto.addressCol || prev.mapping.planAddressCol,
        },
      }));
    } else {
      setState((prev) => ({
        ...prev,
        mapping: {
          ...prev.mapping,
          factPlateCol: auto.plateCol || prev.mapping.factPlateCol,
          factAddressCol: auto.addressCol || prev.mapping.factAddressCol,
        },
      }));
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Настройка колонок</h2>
        <p className="text-slate-400 mt-2 text-sm sm:text-base">Укажите, в каких колонках находятся госномера и адреса в каждом файле</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Plan Mapping */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-emerald-50 to-emerald-100/50 border-b border-emerald-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md shadow-emerald-200">
                <span className="text-white font-bold text-sm">П</span>
              </div>
              <div>
                <h3 className="font-semibold text-emerald-900">План</h3>
                <p className="text-xs text-emerald-600/70">{state.planFile?.name}</p>
              </div>
            </div>
            <button
              onClick={() => redoAutoDetect('plan')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              Авто
            </button>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0" />
                  </svg>
                  Колонка «Гос. номер»
                </span>
              </label>
              <select
                value={mapping.planPlateCol}
                onChange={(e) => updateMapping('planPlateCol', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all text-sm"
              >
                <option value="">— Выберите колонку —</option>
                {planHeaders.map((h: string) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Колонка «Адрес»
                </span>
              </label>
              <select
                value={mapping.planAddressCol}
                onChange={(e) => updateMapping('planAddressCol', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all text-sm"
              >
                <option value="">— Выберите колонку —</option>
                {planHeaders.map((h: string) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            {/* Preview */}
            {mapping.planPlateCol && mapping.planAddressCol && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-400 mb-3 font-semibold uppercase tracking-wider">Предпросмотр</p>
                <div className="space-y-1.5">
                  {planData.slice(0, 3).map((row: Record<string, string>, i: number) => (
                    <div key={i} className="text-xs text-slate-600 flex items-center gap-2 py-1">
                      <span className="font-mono bg-white px-2 py-0.5 rounded-md border border-slate-200 font-medium text-slate-800">
                        {row[mapping.planPlateCol] || '—'}
                      </span>
                      <svg className="w-3 h-3 text-slate-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                      <span className="truncate text-slate-500">{row[mapping.planAddressCol] || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Fact Mapping */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-blue-100/50 border-b border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-500 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
                <span className="text-white font-bold text-sm">Ф</span>
              </div>
              <div>
                <h3 className="font-semibold text-blue-900">Факт</h3>
                <p className="text-xs text-blue-600/70">{state.factFile?.name}</p>
              </div>
            </div>
            <button
              onClick={() => redoAutoDetect('fact')}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              Авто
            </button>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0" />
                  </svg>
                  Колонка «Гос. номер»
                </span>
              </label>
              <select
                value={mapping.factPlateCol}
                onChange={(e) => updateMapping('factPlateCol', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all text-sm"
              >
                <option value="">— Выберите колонку —</option>
                {factHeaders.map((h: string) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Колонка «Адрес»
                </span>
              </label>
              <select
                value={mapping.factAddressCol}
                onChange={(e) => updateMapping('factAddressCol', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all text-sm"
              >
                <option value="">— Выберите колонку —</option>
                {factHeaders.map((h: string) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            {/* Preview */}
            {mapping.factPlateCol && mapping.factAddressCol && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-400 mb-3 font-semibold uppercase tracking-wider">Предпросмотр</p>
                <div className="space-y-1.5">
                  {factData.slice(0, 3).map((row: Record<string, string>, i: number) => (
                    <div key={i} className="text-xs text-slate-600 flex items-center gap-2 py-1">
                      <span className="font-mono bg-white px-2 py-0.5 rounded-md border border-slate-200 font-medium text-slate-800">
                        {row[mapping.factPlateCol] || '—'}
                      </span>
                      <svg className="w-3 h-3 text-slate-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                      <span className="truncate text-slate-500">{row[mapping.factAddressCol] || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-amber-50/80 border border-amber-200/60 rounded-2xl p-5 flex gap-4">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <p className="text-sm text-amber-800 font-semibold">Автоматическая предобработка данных</p>
          <p className="text-sm text-amber-700/80 mt-1">
            Перед сравнением все госномера будут приведены к верхнему регистру, а лишние пробелы в начале и конце строк — удалены. Это решает 90% проблем с ошибками сопоставления.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl font-semibold text-slate-500 hover:text-slate-700 hover:bg-white transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" />
          </svg>
          Назад
        </button>
        <button
          onClick={handleCompare}
          disabled={!allSelected}
          className={`px-10 py-3.5 rounded-xl font-semibold text-base transition-all flex items-center gap-3 ${
            allSelected
              ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-200 hover:shadow-xl hover:shadow-emerald-300 hover:from-emerald-600 hover:to-emerald-700 active:scale-[0.98]'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
          }`}
        >
          Сравнить данные
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default Step2Mapping;
