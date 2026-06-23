import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ThumbsUp, MessageSquare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { DashboardData, TrendsData } from '@/types/dashboard';

interface PositiveCategoriesProps {
  data: DashboardData;
  trends: TrendsData | null;
  selectedSystem: string;
}

export function PositiveCategories({ data, trends, selectedSystem }: PositiveCategoriesProps) {
  const { positive_categories, system_categories_p1, system_categories_p2, metadata } = data;

  // Фильтруем по системе если нужно
  const filteredCategories = useMemo(() => {
    if (selectedSystem === 'all') return positive_categories;
    
    // Получаем категории для выбранной системы
    const sysP1 = system_categories_p1[selectedSystem] || {};
    const sysP2 = system_categories_p2[selectedSystem] || {};
    
    const positiveNames = ['Контент/Материалы', 'Платформа/Удобство', 'Поддержка/Эксперты', 
                           'Общее удовлетворение', 'Ценность/ROI', 'Актуальность', 'Обучение/Развитие'];
    
    return positiveNames.map(cat => {
      const c1 = sysP1[cat] || 0;
      const c2 = sysP2[cat] || 0;
      return {
        category: cat,
        count_p1: c1,
        count_p2: c2,
        change: c2 - c1,
        change_pct: c1 > 0 ? ((c2 - c1) / c1 * 100) : 0,
        avg_score_p1: 0,
        avg_score_p2: 0
      };
    }).filter(c => c.count_p1 > 0 || c.count_p2 > 0);
  }, [positive_categories, system_categories_p1, system_categories_p2, selectedSystem]);

  // Данные для графика
  const chartData = useMemo(() => {
    return filteredCategories.map(c => ({
      name: c.category,
      '2025': c.count_p1,
      '2026': c.count_p2,
      change: c.change
    }));
  }, [filteredCategories]);

  // Тренды для отображения
  const trendsData = useMemo(() => {
    if (!trends) return null;
    return trends.positive;
  }, [trends]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Категории позитива</h2>
        <p className="text-sm text-slate-500 mt-1">
          За что хвалят систему | {selectedSystem === 'all' ? 'Все системы' : selectedSystem}
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              Позитивных комментариев 2026
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800">
              {filteredCategories.reduce((sum, c) => sum + c.count_p2, 0).toLocaleString()}
            </div>
            <div className="text-sm text-slate-500 mt-1">
              vs {filteredCategories.reduce((sum, c) => sum + c.count_p1, 0).toLocaleString()} в 2025
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Топ категория 2026
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-slate-800">
              {filteredCategories.length > 0 ? 
                filteredCategories.reduce((max, c) => c.count_p2 > max.count_p2 ? c : max, filteredCategories[0]).category 
                : '—'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-blue-500" />
              Прирост/снижение
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800">
              {filteredCategories.reduce((sum, c) => sum + c.change, 0) > 0 ? '+' : ''}
              {filteredCategories.reduce((sum, c) => sum + c.change, 0)}
            </div>
            <div className="text-sm text-slate-500 mt-1">комментариев к прошлому году</div>
          </CardContent>
        </Card>
      </div>

      {/* График */}
      <Card>
        <CardHeader>
          <CardTitle>Распределение позитивных комментариев по категориям</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={80} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [value.toLocaleString(), '']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
              <Legend />
              <Bar dataKey="2025" name={metadata.period1} fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="2026" name={metadata.period2} fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Таблица категорий */}
      <Card>
        <CardHeader>
          <CardTitle>Детализация по категориям</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-500">Категория</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">2025</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">2026</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">Изменение</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">Динамика</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((cat) => (
                  <tr key={cat.category} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-700">{cat.category}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{cat.count_p1.toLocaleString()}</td>
                    <td className="text-right py-3 px-4 font-medium text-slate-800">{cat.count_p2.toLocaleString()}</td>
                    <td className={`text-right py-3 px-4 font-medium ${cat.change > 0 ? 'text-emerald-600' : cat.change < 0 ? 'text-red-600' : 'text-slate-400'}`}>
                      {cat.change > 0 ? '+' : ''}{cat.change}
                    </td>
                    <td className="text-right py-3 px-4">
                      {cat.change > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <TrendingUp className="w-4 h-4" /> Рост
                        </span>
                      ) : cat.change < 0 ? (
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <TrendingDown className="w-4 h-4" /> Снижение
                        </span>
                      ) : (
                        <span className="text-slate-400">Без изменений</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Тренды подтем */}
      {trendsData && selectedSystem === 'all' && (
        <Card>
          <CardHeader>
            <CardTitle>Тренды подтем в позитивных отзывах</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {Object.entries(trendsData).map(([category, periods]) => (
                <div key={category} className="space-y-3">
                  <h4 className="font-semibold text-slate-700">{category}</h4>
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">2025 — ключевые темы:</div>
                      <div className="flex flex-wrap gap-1">
                        {periods.period1.top_words.slice(0, 6).map(([word, count]) => (
                          <span key={word} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                            {word} ({count})
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">2026 — ключевые темы:</div>
                      <div className="flex flex-wrap gap-1">
                        {periods.period2.top_words.slice(0, 6).map(([word, count]) => (
                          <span key={word} className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full">
                            {word} ({count})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
