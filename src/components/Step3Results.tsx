import { useState, useMemo } from 'react';
import type { AppState } from '../App';
import { exportToExcel } from '../utils/dataProcessing';

interface Props {
  state: AppState;
  onBack: () => void;
}

function Step3Results({ state, onBack }: Props) {
  const { result, mapping } = state;
  const [filterPlate, setFilterPlate] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'plan' | 'outOfPlan'>('plan');
  const [planPage, setPlanPage] = useState(1);
  const [outPage, setOutPage] = useState(1);
  const pageSize = 25;

  if (!result) return null;

  const { planWithStatus, factOutOfPlan } = result;

  // Unique plates for filter
  const allPlates = useMemo(() => {
    const plates = new Set<string>();
    planWithStatus.forEach((r) => plates.add(r._plate));
    factOutOfPlan.forEach((r) => plates.add(r._plate));
    return Array.from(plates).sort();
  }, [planWithStatus, factOutOfPlan]);

  // Filtered data
  const filteredPlan = useMemo(() => {
    if (filterPlate === 'all') return planWithStatus;
    return planWithStatus.filter((r) => r._plate === filterPlate);
  }, [planWithStatus, filterPlate]);

  const filteredOutOfPlan = useMemo(() => {
    if (filterPlate === 'all') return factOutOfPlan;
    return factOutOfPlan.filter((r) => r._plate === filterPlate);
  }, [factOutOfPlan, filterPlate]);

  // Filtered metrics
  const filteredMetrics = useMemo(() => {
    const totalPlan = filteredPlan.length;
    const visited = filteredPlan.filter((r) => r._status === 'Посещен').length;
    const notVisited = filteredPlan.filter((r) => r._status === 'Не посещен').length;
    const outOfPlan = filteredOutOfPlan.length;
    return { totalPlan, visited, notVisited, outOfPlan };
  }, [filteredPlan, filteredOutOfPlan]);

  const visitedPercent = filteredMetrics.totalPlan > 0
    ? Math.round((filteredMetrics.visited / filteredMetrics.totalPlan) * 100)
    : 0;

  // Pagination
  const planTotalPages = Math.max(1, Math.ceil(filteredPlan.length / pageSize));
  const planPaginated = filteredPlan.slice((planPage - 1) * pageSize, planPage * pageSize);

  const outTotalPages = Math.max(1, Math.ceil(filteredOutOfPlan.length / pageSize));
  const outPaginated = filteredOutOfPlan.slice((outPage - 1) * pageSize, outPage * pageSize);

  const handleExport = () => {
    exportToExcel(result, mapping);
  };

  // Table columns — key columns first (Гос номер, Адрес, Статус), then others
  const planColumns = useMemo(() => {
    if (planWithStatus.length === 0) return [];
    const allCols = Object.keys(planWithStatus[0]).filter(
      (k) => !k.startsWith('_') || k === '_status'
    );
    // Reorder: plate col, address col, status, then rest
    const ordered: string[] = [];
    const rest: string[] = [];
    for (const col of allCols) {
      if (col === mapping.planPlateCol) ordered.push(col);
      else if (col === mapping.planAddressCol) ordered.push(col);
      else if (col === '_status') ordered.push(col);
      else rest.push(col);
    }
    return [...ordered, ...rest];
  }, [planWithStatus, mapping.planPlateCol, mapping.planAddressCol]);

  const factColumns = useMemo(() => {
    if (factOutOfPlan.length === 0) return [];
    const allCols = Object.keys(factOutOfPlan[0]).filter(
      (k) => !k.startsWith('_') || k === '_status'
    );
    const ordered: string[] = [];
    const rest: string[] = [];
    for (const col of allCols) {
      if (col === mapping.factPlateCol) ordered.push(col);
      else if (col === mapping.factAddressCol) ordered.push(col);
      else if (col === '_status') ordered.push(col);
      else rest.push(col);
    }
    return [...ordered, ...rest];
  }, [factOutOfPlan, mapping.factPlateCol, mapping.factAddressCol]);

  const getDisplayLabel = (key: string): string => {
    if (key === '_status') return 'Статус';
    return key;
  };

  const renderCellValue = (row: Record<string, string | number>, key: string) => {
    if (key === '_status') {
      const val = String(row[key]);
      if (val === 'Посещен') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Посещен
          </span>
        );
      }
      if (val === 'Не посещен') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200/50">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Не посещен
          </span>
        );
      }
      if (val === 'Вне плана') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/50">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01" />
            </svg>
            Вне плана
          </span>
        );
      }
    }
    if (key === mapping.planPlateCol || key === mapping.factPlateCol) {
      return <span className="font-mono text-sm font-semibold text-slate-800">{String(row[key])}</span>;
    }
    if (key === mapping.planAddressCol || key === mapping.factAddressCol) {
      return <span className="text-sm text-slate-600 max-w-xs truncate block">{String(row[key])}</span>;
    }
    return <span className="text-sm text-slate-500">{String(row[key])}</span>;
  };

  const metricCards = [
    {
      label: 'Всего в плане',
      value: filteredMetrics.totalPlan,
      bgColor: 'from-slate-50 to-slate-100/50',
      textColor: 'text-slate-700',
      borderColor: 'border-slate-200/50',
      iconBg: 'bg-slate-200/80',
      iconColor: 'text-slate-600',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      label: 'Посещено по плану',
      value: filteredMetrics.visited,
      bgColor: 'from-emerald-50 to-emerald-100/30',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200/50',
      iconBg: 'bg-emerald-200/80',
      iconColor: 'text-emerald-600',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Не посещено',
      value: filteredMetrics.notVisited,
      bgColor: 'from-red-50 to-red-100/30',
      textColor: 'text-red-700',
      borderColor: 'border-red-200/50',
      iconBg: 'bg-red-200/80',
      iconColor: 'text-red-600',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Вне плана',
      value: filteredMetrics.outOfPlan,
      bgColor: 'from-amber-50 to-amber-100/30',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200/50',
      iconBg: 'bg-amber-200/80',
      iconColor: 'text-amber-600',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
  ];

  const renderPagination = (
    currentPage: number,
    totalPages: number,
    setPage: (p: number) => void
  ) => {
    if (totalPages <= 1) return null;
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }

    return (
      <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50/50">
        <span className="text-xs text-slate-400">
          Стр. {currentPage} из {totalPages}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            ←
          </button>
          {pages.map((p, i) =>
            typeof p === 'string' ? (
              <span key={`e${i}`} className="px-1 text-xs text-slate-300">…</span>
            ) : (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-2.5 py-1 text-xs rounded-lg transition-all ${
                  currentPage === p
                    ? 'bg-emerald-500 text-white font-semibold shadow-sm'
                    : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            →
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Результаты сверки</h2>
        <p className="text-slate-400 mt-2 text-sm sm:text-base">Сравнение плановых и фактических данных маршрутов ТКО</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metricCards.map((card, idx) => (
          <div
            key={card.label}
            className={`bg-gradient-to-br ${card.bgColor} rounded-2xl p-4 sm:p-5 border ${card.borderColor} animate-count-up`}
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs sm:text-sm text-slate-500 font-medium">{card.label}</span>
              <div className={`w-8 h-8 ${card.iconBg} rounded-lg flex items-center justify-center ${card.iconColor}`}>
                {card.icon}
              </div>
            </div>
            <div className={`text-2xl sm:text-4xl font-bold ${card.textColor}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-slate-600">Выполнение плана</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-emerald-600">{visitedPercent}%</span>
          </div>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              visitedPercent >= 80
                ? 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                : visitedPercent >= 50
                ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                : 'bg-gradient-to-r from-red-400 to-red-500'
            }`}
            style={{ width: `${visitedPercent}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-400">
          <span>{filteredMetrics.visited} посещено</span>
          <span>{filteredMetrics.notVisited} не посещено</span>
        </div>
      </div>

      {/* Toolbar: Filter + Export */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Фильтр:
          </label>
          <select
            value={filterPlate}
            onChange={(e) => {
              setFilterPlate(e.target.value);
              setPlanPage(1);
              setOutPage(1);
            }}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all"
          >
            <option value="all">Все госномера</option>
            {allPlates.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          {filterPlate !== 'all' && (
            <button
              onClick={() => { setFilterPlate('all'); setPlanPage(1); setOutPage(1); }}
              className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded-lg hover:bg-slate-100 transition-all"
            >
              ✕ Сбросить
            </button>
          )}
        </div>
        <button
          onClick={handleExport}
          className="px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-lg shadow-emerald-200/50 hover:shadow-xl transition-all flex items-center gap-2 text-sm active:scale-[0.98]"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Скачать отчёт (.xlsx)
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setActiveTab('plan')}
            className={`flex-1 px-6 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'plan'
                ? 'text-emerald-700 bg-emerald-50/50 border-b-2 border-emerald-500'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50/50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Анализ плана
            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${
              activeTab === 'plan' ? 'bg-emerald-200/80 text-emerald-800' : 'bg-slate-100 text-slate-400'
            }`}>
              {filteredPlan.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('outOfPlan')}
            className={`flex-1 px-6 py-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'outOfPlan'
                ? 'text-amber-700 bg-amber-50/50 border-b-2 border-amber-500'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50/50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Внеплановые посещения
            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${
              activeTab === 'outOfPlan' ? 'bg-amber-200/80 text-amber-800' : 'bg-slate-100 text-slate-400'
            }`}>
              {filteredOutOfPlan.length}
            </span>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {activeTab === 'plan' && (
            <>
              {filteredPlan.length === 0 ? (
                <div className="text-center py-16 text-slate-300">
                  <svg className="w-14 h-14 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg font-medium">Нет данных для отображения</p>
                  <p className="text-sm mt-1">Попробуйте изменить фильтр</p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/80">
                      <th className="px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 w-12">
                        №
                      </th>
                      {planColumns.map((col) => (
                        <th
                          key={col}
                          className="px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 whitespace-nowrap"
                        >
                          {getDisplayLabel(col)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {planPaginated.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-slate-50 transition-colors ${
                          row._status === 'Не посещен'
                            ? 'bg-red-50/40 hover:bg-red-50/60'
                            : 'hover:bg-slate-50/50'
                        }`}
                      >
                        <td className="px-4 py-3 text-xs text-slate-300 font-medium">
                          {(planPage - 1) * pageSize + i + 1}
                        </td>
                        {planColumns.map((col) => (
                          <td key={col} className="px-4 py-3">
                            {renderCellValue(row, col)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {renderPagination(planPage, planTotalPages, setPlanPage)}
            </>
          )}

          {activeTab === 'outOfPlan' && (
            <>
              {filteredOutOfPlan.length === 0 ? (
                <div className="text-center py-16 text-slate-300">
                  <svg className="w-14 h-14 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-lg font-medium">Нет внеплановых посещений</p>
                  <p className="text-sm mt-1">Все выезды соответствуют плану! 🎉</p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/80">
                      <th className="px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 w-12">
                        №
                      </th>
                      {factColumns.map((col) => (
                        <th
                          key={col}
                          className="px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 whitespace-nowrap"
                        >
                          {getDisplayLabel(col)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {outPaginated.map((row, i) => (
                      <tr
                        key={i}
                        className="border-b border-slate-50 hover:bg-amber-50/30 transition-colors"
                      >
                        <td className="px-4 py-3 text-xs text-slate-300 font-medium">
                          {(outPage - 1) * pageSize + i + 1}
                        </td>
                        {factColumns.map((col) => (
                          <td key={col} className="px-4 py-3">
                            {renderCellValue(row, col)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {renderPagination(outPage, outTotalPages, setOutPage)}
            </>
          )}
        </div>
      </div>

      {/* Back Button */}
      <div className="flex justify-start pt-2">
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl font-semibold text-slate-500 hover:text-slate-700 hover:bg-white transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" />
          </svg>
          Вернуться к настройкам
        </button>
      </div>
    </div>
  );
}

export default Step3Results;
