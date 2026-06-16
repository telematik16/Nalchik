import { useCallback, useState } from 'react';
import type { AppState } from '../App';
import { parseUploadedFile } from '../utils/dataProcessing';

interface Props {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onNext: () => void;
}

function Step1Upload({ state, setState, onNext }: Props) {
  const [planLoading, setPlanLoading] = useState(false);
  const [factLoading, setFactLoading] = useState(false);
  const [planError, setPlanError] = useState('');
  const [factError, setFactError] = useState('');
  const [planDragOver, setPlanDragOver] = useState(false);
  const [factDragOver, setFactDragOver] = useState(false);

  const handlePlanFile = useCallback(async (file: File) => {
    setPlanError('');
    setPlanLoading(true);
    try {
      const parsed = await parseUploadedFile(file);
      if (parsed.rowCount === 0) {
        setPlanError('Файл пуст или не содержит данных');
        setPlanLoading(false);
        return;
      }
      setState((prev) => ({
        ...prev,
        planFile: parsed,
        mapping: { ...prev.mapping, planPlateCol: '', planAddressCol: '' },
        result: null,
      }));
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Ошибка при чтении файла');
    }
    setPlanLoading(false);
  }, [setState]);

  const handleFactFile = useCallback(async (file: File) => {
    setFactError('');
    setFactLoading(true);
    try {
      const parsed = await parseUploadedFile(file);
      if (parsed.rowCount === 0) {
        setFactError('Файл пуст или не содержит данных');
        setFactLoading(false);
        return;
      }
      setState((prev) => ({
        ...prev,
        factFile: parsed,
        mapping: { ...prev.mapping, factPlateCol: '', factAddressCol: '' },
        result: null,
      }));
    } catch (err) {
      setFactError(err instanceof Error ? err.message : 'Ошибка при чтении файла');
    }
    setFactLoading(false);
  }, [setState]);

  const canProceed = state.planFile !== null && state.factFile !== null && !planLoading && !factLoading;

  const handleDrop = (e: React.DragEvent, type: 'plan' | 'fact') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'plan') setPlanDragOver(false);
    else setFactDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'csv' || ext === 'xls') {
        if (type === 'plan') handlePlanFile(file);
        else handleFactFile(file);
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Загрузка данных</h2>
        <p className="text-slate-400 mt-2 text-sm sm:text-base">Загрузите два файла: плановый от контрагента и фактический из системы «Телематик»</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Plan File Upload */}
        <div
          className={`relative rounded-2xl p-6 sm:p-8 transition-all cursor-pointer group ${
            planDragOver
              ? 'border-2 border-emerald-400 bg-emerald-50 scale-[1.01]'
              : state.planFile
              ? 'border-2 border-emerald-300 bg-emerald-50/30'
              : 'border-2 border-dashed border-slate-200 hover:border-emerald-300 bg-white hover:bg-emerald-50/30'
          }`}
          onDragOver={(e) => { e.preventDefault(); setPlanDragOver(true); }}
          onDragLeave={() => setPlanDragOver(false)}
          onDrop={(e) => handleDrop(e, 'plan')}
          onClick={() => document.getElementById('plan-input')?.click()}
        >
          <input
            id="plan-input"
            type="file"
            accept=".xlsx,.csv,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handlePlanFile(file);
            }}
          />
          <div className="text-center">
            <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all ${
              state.planFile ? 'bg-emerald-100 group-hover:bg-emerald-200' : 'bg-slate-50 group-hover:bg-emerald-50'
            }`}>
              {planLoading ? (
                <svg className="w-8 h-8 text-emerald-500 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : state.planFile ? (
                <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-8 h-8 text-slate-300 group-hover:text-emerald-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold mb-3">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full pulse-dot" />
              ПЛАН
            </div>

            <h3 className="text-base font-semibold text-slate-700 mb-1">Файл от контрагента</h3>
            <p className="text-sm text-slate-400 mb-4">Плановые адреса и госномера мусоровозов</p>

            {state.planFile ? (
              <div className="bg-white/80 backdrop-blur rounded-xl px-4 py-3 inline-block border border-emerald-200/50 shadow-sm">
                <span className="text-sm text-emerald-800 font-medium block">{state.planFile.name}</span>
                <span className="text-xs text-slate-400 mt-0.5 block">
                  {state.planFile.rowCount} строк · {state.planFile.colCount} колонок
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-300">Перетащите файл или нажмите для выбора · .xlsx, .csv</span>
            )}
          </div>
          {planError && (
            <div className="mt-3 text-center">
              <span className="text-red-500 text-sm bg-red-50 px-3 py-1 rounded-lg">{planError}</span>
            </div>
          )}
        </div>

        {/* Fact File Upload */}
        <div
          className={`relative rounded-2xl p-6 sm:p-8 transition-all cursor-pointer group ${
            factDragOver
              ? 'border-2 border-blue-400 bg-blue-50 scale-[1.01]'
              : state.factFile
              ? 'border-2 border-blue-300 bg-blue-50/30'
              : 'border-2 border-dashed border-slate-200 hover:border-blue-300 bg-white hover:bg-blue-50/30'
          }`}
          onDragOver={(e) => { e.preventDefault(); setFactDragOver(true); }}
          onDragLeave={() => setFactDragOver(false)}
          onDrop={(e) => handleDrop(e, 'fact')}
          onClick={() => document.getElementById('fact-input')?.click()}
        >
          <input
            id="fact-input"
            type="file"
            accept=".xlsx,.csv,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFactFile(file);
            }}
          />
          <div className="text-center">
            <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all ${
              state.factFile ? 'bg-blue-100 group-hover:bg-blue-200' : 'bg-slate-50 group-hover:bg-blue-50'
            }`}>
              {factLoading ? (
                <svg className="w-8 h-8 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : state.factFile ? (
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-8 h-8 text-slate-300 group-hover:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold mb-3">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full pulse-dot" />
              ФАКТ
            </div>

            <h3 className="text-base font-semibold text-slate-700 mb-1">Выгрузка из «Телематик»</h3>
            <p className="text-sm text-slate-400 mb-4">Фактически посещённые адреса и госномера</p>

            {state.factFile ? (
              <div className="bg-white/80 backdrop-blur rounded-xl px-4 py-3 inline-block border border-blue-200/50 shadow-sm">
                <span className="text-sm text-blue-800 font-medium block">{state.factFile.name}</span>
                <span className="text-xs text-slate-400 mt-0.5 block">
                  {state.factFile.rowCount} строк · {state.factFile.colCount} колонок
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-300">Перетащите файл или нажмите для выбора · .xlsx, .csv</span>
            )}
          </div>
          {factError && (
            <div className="mt-3 text-center">
              <span className="text-red-500 text-sm bg-red-50 px-3 py-1 rounded-lg">{factError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Supported formats info */}
      <div className="flex items-center justify-center gap-6 text-xs text-slate-300">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          .xlsx
        </span>
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          .csv
        </span>
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          .xls
        </span>
      </div>

      {/* Next Button */}
      <div className="flex justify-center pt-2">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className={`px-10 py-3.5 rounded-xl font-semibold text-base transition-all flex items-center gap-3 ${
            canProceed
              ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-200 hover:shadow-xl hover:shadow-emerald-300 hover:from-emerald-600 hover:to-emerald-700 active:scale-[0.98]'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
          }`}
        >
          Далее — Настройка колонок
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default Step1Upload;
