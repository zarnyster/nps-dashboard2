import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ThumbsDown, MessageSquare, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { DashboardData, TrendsData } from '@/types/dashboard';

interface NegativeCategoriesProps {
  data: DashboardData;
  trends: TrendsData | null;
  selectedSystem: string;
}

export function NegativeCategories({ data, trends, selectedSystem }: NegativeCategoriesProps) {
  const { negative_categories, system_categories_p1, system_categories_p2, metadata } = data;

  // Фильтруем по системе если нужно
  const filteredCategories = useMemo(() => {
    if (selectedSystem === 'all') return negative_categories;
    
    const sysP1 = system_categories_p1[selectedSystem] || {};
    const sysP2 = system_categories_p2[selectedSystem] || {};
    
    const negativeNames = ['Поддержка', 'Платформа', 'Общее недовольство', 'Сервис', 'Цена', 
                           'Контент', 'Поиск', 'Звонки/спам', 'Обучение', 'Положительный отзыв низкая оценка'];
    
    return negativeNames.map(cat => {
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
  }, [negative_categories, system_categories_p1, system_categories_p2, selectedSystem]);

  // Данные для графика
  const chartData = useMemo(() => {
    return filteredCategories.map(c => ({
      name: c.category,
      '2025': c.count_p1,
      '2026': c.count_p2,
      change: c.change
    }));
  }, [filteredCategories]);

  // Категории с ростом (плохо)
  const growingCategories = useMemo(() => {
    return filteredCategories.filter(c => c.change > 0).sort((a, b) => b.change - a.change);
  }, [filteredCategories]);

  // Категории со снижением (хорошо)
  const decliningCategories = useMemo(() => {
    return filteredCategories.filter(c => c.change < 0).sort((a, b) => a.change - b.change);
  }, [filteredCategories]);

  // Тренды
  const trendsData = useMemo(() => {
    if (!trends) return null;
    return trends.negative;
  }, [trends]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Категории негатива</h2>
        <p className="text-sm text-slate-500 mt-1">
          За что ругают систему | {selectedSystem === 'all' ? 'Все системы' : selectedSystem}
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-red-500" />
              Негативных комментариев 2026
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
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Топ проблема 2026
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
              <ThumbsDown className="w-4 h-4 text-red-500" />
              Улучшение/ухудшение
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
          <CardTitle>Распределение негативных комментариев по категориям</CardTitle>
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
              <Bar dataKey="2026" name={metadata.period2} fill="#ef4444" radius={[4, 4, 0, 0]} />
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
                    <td className={`text-right py-3 px-4 font-medium ${cat.change < 0 ? 'text-emerald-600' : cat.change > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                      {cat.change > 0 ? '+' : ''}{cat.change}
                    </td>
                    <td className="text-right py-3 px-4">
                      {cat.change < 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <TrendingDown className="w-4 h-4" /> Улучшение
                        </span>
                      ) : cat.change > 0 ? (
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <TrendingUp className="w-4 h-4" /> Ухудшение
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

      {/* Улучшения и ухудшения */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-700">
              <TrendingDown className="w-5 h-5" />
              Что стало лучше (снижение жалоб)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {decliningCategories.map((cat) => (
                <div key={cat.category} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <div className="font-medium text-slate-800">{cat.category}</div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-emerald-700">{cat.change}</div>
                    <div className="text-xs text-slate-500">{cat.count_p1} → {cat.count_p2}</div>
                  </div>
                </div>
              ))}
              {decliningCategories.length === 0 && (
                <div className="text-center text-slate-400 py-4">Нет категорий со снижением</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <TrendingUp className="w-5 h-5" />
              Что стало хуже (рост жалоб)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {growingCategories.map((cat) => (
                <div key={cat.category} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="font-medium text-slate-800">{cat.category}</div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-700">+{cat.change}</div>
                    <div className="text-xs text-slate-500">{cat.count_p1} → {cat.count_p2}</div>
                  </div>
                </div>
              ))}
              {growingCategories.length === 0 && (
                <div className="text-center text-slate-400 py-4">Нет категорий с ростом</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Тренды подтем */}
      {trendsData && selectedSystem === 'all' && (
        <Card>
          <CardHeader>
            <CardTitle>Тренды подтем в негативных отзывах</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(trendsData).map(([category, periods]) => (
                <div key={category} className="space-y-3">
                  <h4 className="font-semibold text-slate-700">{category}</h4>
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">2025 — ключевые темы:</div>
                      <div className="flex flex-wrap gap-1">
                        {periods.period1.top_words.slice(0, 6).map(([word, count]) => (
                          <span key={word} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-full">
                            {word} ({count})
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">2026 — ключевые темы:</div>
                      <div className="flex flex-wrap gap-1">
                        {periods.period2.top_words.slice(0, 6).map(([word, count]) => (
                          <span key={word} className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-full">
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
