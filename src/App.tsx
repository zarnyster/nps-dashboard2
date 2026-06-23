import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { SystemFilter } from '@/components/dashboard/SystemFilter';
import { OverallNPS } from '@/components/dashboard/OverallNPS';
import { SystemDynamics } from '@/components/dashboard/SystemDynamics';
import { PositiveCategories } from '@/components/dashboard/PositiveCategories';
import { NegativeCategories } from '@/components/dashboard/NegativeCategories';
import { ReviewsCatalog } from '@/components/dashboard/ReviewsCatalog';
import { BarChart3, TrendingUp, ThumbsUp, ThumbsDown, Loader2, MessageSquare } from 'lucide-react';

const TABS = [
  { id: 'overall', label: 'Общая картина', short: 'NPS', icon: BarChart3 },
  { id: 'systems', label: 'Динамика по системам', short: 'Системы', icon: TrendingUp },
  { id: 'positive', label: 'Позитивные категории', short: 'Позитив', icon: ThumbsUp },
  { id: 'negative', label: 'Негативные категории', short: 'Негатив', icon: ThumbsDown },
  { id: 'reviews', label: 'Каталог отзывов', short: 'Отзывы', icon: MessageSquare },
] as const;

function App() {
  const { data, trends, loading, error } = useDashboardData();
  const [selectedSystem, setSelectedSystem] = useState('all');
  const [activeTab, setActiveTab] = useState('overall');

  const systems = useMemo(() => {
    if (!data) return [];
    return data.systems.map(s => s.system);
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Загрузка данных...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 font-medium">Ошибка загрузки данных</p>
          <p className="text-slate-400 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 leading-tight">NPS Dashboard</h1>
                <p className="text-xs text-slate-500">Справочные системы</p>
              </div>
            </div>
            <div className="hidden sm:block text-sm text-slate-500">
              {data.metadata.period1} vs {data.metadata.period2}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filter */}
        <div className="mb-6">
          <SystemFilter 
            systems={systems} 
            selectedSystem={selectedSystem} 
            onSystemChange={setSelectedSystem} 
          />
        </div>

        {/* Custom Tabs */}
        <div className="space-y-6">
          {/* Tab buttons */}
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-white text-slate-800 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.short}</span>
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div>
            {activeTab === 'overall' && <OverallNPS data={data} />}
            {activeTab === 'systems' && <SystemDynamics data={data} selectedSystem={selectedSystem} />}
            {activeTab === 'positive' && <PositiveCategories data={data} trends={trends} selectedSystem={selectedSystem} />}
            {activeTab === 'negative' && <NegativeCategories data={data} trends={trends} selectedSystem={selectedSystem} />}
            {activeTab === 'reviews' && <ReviewsCatalog />}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-xs text-slate-400 text-center">
            NPS Dashboard — Данные за период с {data.metadata.period1} по {data.metadata.period2}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
