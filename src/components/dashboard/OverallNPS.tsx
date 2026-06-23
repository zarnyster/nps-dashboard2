import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus, Users, ThumbsUp, ThumbsDown, MinusIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import type { DashboardData } from '@/types/dashboard';

interface OverallNPSProps {
  data: DashboardData;
}

const COLORS = ['#ef4444', '#f59e0b', '#22c55e'];

export function OverallNPS({ data }: OverallNPSProps) {
  const { overall, metadata } = data;
  const p1 = overall.p1;
  const p2 = overall.p2;

  const npsChange = p2.nps - p1.nps;
  const detractorsChange = p2.detractors_pct - p1.detractors_pct;
  const neutralChange = p2.neutral_pct - p1.neutral_pct;
  const promotersChange = p2.promoters_pct - p1.promoters_pct;

  const scoreDistData = [
    { name: 'Детракторы (0-6)', p1: p1.detractors_pct, p2: p2.detractors_pct, color: '#ef4444' },
    { name: 'Нейтралы (7-8)', p1: p1.neutral_pct, p2: p2.neutral_pct, color: '#f59e0b' },
    { name: 'Промоутеры (9-10)', p1: p1.promoters_pct, p2: p2.promoters_pct, color: '#22c55e' },
  ];

  const pieDataP1 = [
    { name: '0-6', value: p1.score_distribution['0-6'] },
    { name: '7-8', value: p1.score_distribution['7-8'] },
    { name: '9-10', value: p1.score_distribution['9-10'] },
  ];

  const pieDataP2 = [
    { name: '0-6', value: p2.score_distribution['0-6'] },
    { name: '7-8', value: p2.score_distribution['7-8'] },
    { name: '9-10', value: p2.score_distribution['9-10'] },
  ];

  function ChangeIndicator({ value, reverse = false }: { value: number; reverse?: boolean }) {
    const isPositive = reverse ? value < 0 : value > 0;
    const isNegative = reverse ? value > 0 : value < 0;
    
    if (Math.abs(value) < 0.1) {
      return <MinusIcon className="w-4 h-4 text-slate-400" />;
    }
    
    return isPositive ? (
      <TrendingUp className="w-4 h-4 text-emerald-500" />
    ) : isNegative ? (
      <TrendingDown className="w-4 h-4 text-red-500" />
    ) : (
      <Minus className="w-4 h-4 text-slate-400" />
    );
  }

  return (
    <div className="space-y-6">
      {/* Заголовок сравнения */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Общая картина NPS</h2>
          <p className="text-sm text-slate-500 mt-1">
            Сравнение: {metadata.period1} vs {metadata.period2}
          </p>
        </div>
      </div>

      {/* KPI карточки */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* NPS */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">NPS Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-slate-800">{p2.nps}</div>
                <div className="text-sm text-slate-500">{metadata.period2}</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  <ChangeIndicator value={npsChange} />
                  <span className={`text-sm font-medium ${npsChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {npsChange > 0 ? '+' : ''}{npsChange.toFixed(1)}
                  </span>
                </div>
                <div className="text-xs text-slate-400">{p1.nps} в 2025</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Детракторы */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <ThumbsDown className="w-4 h-4 text-red-500" />
              Детракторы (0-6)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-slate-800">{p2.detractors_pct}%</div>
                <div className="text-sm text-slate-500">{p2.detractors.toLocaleString()} чел.</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  <ChangeIndicator value={-detractorsChange} reverse />
                  <span className={`text-sm font-medium ${detractorsChange <= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {detractorsChange > 0 ? '+' : ''}{detractorsChange.toFixed(1)}%
                  </span>
                </div>
                <div className="text-xs text-slate-400">{p1.detractors_pct}% в 2025</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Нейтралы */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <Minus className="w-4 h-4 text-amber-500" />
              Нейтралы (7-8)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-slate-800">{p2.neutral_pct}%</div>
                <div className="text-sm text-slate-500">{p2.neutral.toLocaleString()} чел.</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  <ChangeIndicator value={-neutralChange} reverse />
                  <span className={`text-sm font-medium ${neutralChange <= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {neutralChange > 0 ? '+' : ''}{neutralChange.toFixed(1)}%
                  </span>
                </div>
                <div className="text-xs text-slate-400">{p1.neutral_pct}% в 2025</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Промоутеры */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-emerald-500" />
              Промоутеры (9-10)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-slate-800">{p2.promoters_pct}%</div>
                <div className="text-sm text-slate-500">{p2.promoters.toLocaleString()} чел.</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  <ChangeIndicator value={promotersChange} />
                  <span className={`text-sm font-medium ${promotersChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {promotersChange > 0 ? '+' : ''}{promotersChange.toFixed(1)}%
                  </span>
                </div>
                <div className="text-xs text-slate-400">{p1.promoters_pct}% в 2025</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Графики распределения */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Столбчатая диаграмма */}
        <Card>
          <CardHeader>
            <CardTitle>Доля оценок: 2025 vs 2026</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={scoreDistData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} unit="%" />
                <Tooltip 
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Legend />
                <Bar dataKey="p1" name={metadata.period1} fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="p2" name={metadata.period2} fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Круговые диаграммы */}
        <Card>
          <CardHeader>
            <CardTitle>Распределение оценок</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-center justify-around">
              <div className="text-center">
                <div className="text-sm font-medium text-slate-500 mb-2">{metadata.period1}</div>
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie
                      data={pieDataP1}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      dataKey="value"
                      strokeWidth={2}
                    >
                      {pieDataP1.map((_, index) => (
                        <Cell key={`cell-p1-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => value.toLocaleString()} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center">
                <div className="text-sm font-medium text-slate-500 mb-2">{metadata.period2}</div>
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie
                      data={pieDataP2}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      dataKey="value"
                      strokeWidth={2}
                    >
                      {pieDataP2.map((_, index) => (
                        <Cell key={`cell-p2-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => value.toLocaleString()} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="flex items-center justify-center gap-6 mt-2">
              {['Детракторы (0-6)', 'Нейтралы (7-8)', 'Промоутеры (9-10)'].map((label, i) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-xs text-slate-600">{label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Общая статистика */}
      <Card>
        <CardHeader>
          <CardTitle>Общая статистика оценок</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-slate-800">{p2.total.toLocaleString()}</div>
              <div className="text-sm text-slate-500">Всего оценок в 2026</div>
              <div className="text-xs text-slate-400 mt-1">{p1.total.toLocaleString()} в 2025</div>
            </div>
            <div className="text-center p-4 bg-emerald-50 rounded-lg">
              <ThumbsUp className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-emerald-700">{p2.promoters.toLocaleString()}</div>
              <div className="text-sm text-emerald-600">Промоутеров в 2026</div>
              <div className="text-xs text-emerald-500 mt-1">{p1.promoters.toLocaleString()} в 2025</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <ThumbsDown className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-red-700">{p2.detractors.toLocaleString()}</div>
              <div className="text-sm text-red-600">Детракторов в 2026</div>
              <div className="text-xs text-red-500 mt-1">{p1.detractors.toLocaleString()} в 2025</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
