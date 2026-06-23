import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import type { DashboardData } from '@/types/dashboard';

interface SystemDynamicsProps {
  data: DashboardData;
  selectedSystem: string;
}

export function SystemDynamics({ data, selectedSystem }: SystemDynamicsProps) {
  const { systems, monthly_overall, monthly_by_system, metadata } = data;

  // Фильтруем системы
  const filteredSystems = useMemo(() => {
    if (selectedSystem === 'all') return systems;
    return systems.filter(s => s.system === selectedSystem);
  }, [systems, selectedSystem]);

  // Фильтруем месячные данные
  const filteredMonthly = useMemo(() => {
    if (selectedSystem === 'all') return monthly_overall;
    // Агрегируем по выбранной системе
    const systemData = monthly_by_system.filter(m => m.system === selectedSystem);
    const aggregated: Record<string, typeof monthly_overall[0]> = {};
    for (const item of systemData) {
      const key = item.month_name;
      if (!aggregated[key]) {
        aggregated[key] = { ...item, system: 'all' };
      } else {
        aggregated[key].total += item.total;
        aggregated[key].detractors += item.detractors;
        aggregated[key].neutral += item.neutral;
        aggregated[key].promoters += item.promoters;
      }
    }
    return Object.values(aggregated).sort((a, b) => {
      if (a.period !== b.period) return a.period.localeCompare(b.period);
      return a.month - b.month;
    });
  }, [monthly_overall, monthly_by_system, selectedSystem]);

  // Пересчитываем NPS для агрегированных данных
  const monthlyData = useMemo(() => {
    return filteredMonthly.map(m => ({
      ...m,
      nps: m.total > 0 ? ((m.promoters / m.total * 100) - (m.detractors / m.total * 100)) : 0
    }));
  }, [filteredMonthly]);

  // Системы с наибольшим ростом NPS
  const topGrowth = useMemo(() => {
    return [...filteredSystems]
      .filter(s => s.total_p1 > 50 && s.total_p2 > 50)
      .sort((a, b) => b.nps_change - a.nps_change)
      .slice(0, 10);
  }, [filteredSystems]);

  // Системы с наибольшим падением NPS
  const topDecline = useMemo(() => {
    return [...filteredSystems]
      .filter(s => s.total_p1 > 50 && s.total_p2 > 50)
      .sort((a, b) => a.nps_change - b.nps_change)
      .slice(0, 10);
  }, [filteredSystems]);

  // Данные для графика NPS по системам
  const npsChartData = useMemo(() => {
    return [...filteredSystems]
      .filter(s => s.total_p1 + s.total_p2 > 200)
      .sort((a, b) => (b.total_p1 + b.total_p2) - (a.total_p1 + a.total_p2))
      .slice(0, 15)
      .map(s => ({
        name: s.system.length > 20 ? s.system.substring(0, 20) + '...' : s.system,
        'NPS 2025': s.nps_p1,
        'NPS 2026': s.nps_p2,
        change: s.nps_change
      }));
  }, [filteredSystems]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Динамика по системам</h2>
        <p className="text-sm text-slate-500 mt-1">
          {selectedSystem === 'all' ? 'Все системы' : selectedSystem} | {metadata.period1} vs {metadata.period2}
        </p>
      </div>

      {/* График NPS по месяцам */}
      <Card>
        <CardHeader>
          <CardTitle>Динамика NPS по месяцам</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month_name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [`${value.toFixed(1)}`, 'NPS']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="nps" 
                name="NPS" 
                stroke="#3b82f6" 
                strokeWidth={2.5}
                dot={{ fill: '#3b82f6', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* График NPS по системам */}
      {selectedSystem === 'all' && (
        <Card>
          <CardHeader>
            <CardTitle>NPS по системам (топ-15 по объёму)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={npsChartData} layout="vertical" barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={180} />
                <Tooltip 
                  formatter={(value: number) => `${value.toFixed(1)}`}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Legend />
                <Bar dataKey="NPS 2025" fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={12} />
                <Bar dataKey="NPS 2026" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Таблица систем */}
      <Card>
        <CardHeader>
          <CardTitle>Сравнение систем</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-500">Система</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">Оценок 2025</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">Оценок 2026</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">NPS 2025</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">NPS 2026</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-500">Изменение</th>
                </tr>
              </thead>
              <tbody>
                {filteredSystems.map((system) => (
                  <tr key={system.system} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-700">{system.system}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{system.total_p1.toLocaleString()}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{system.total_p2.toLocaleString()}</td>
                    <td className="text-right py-3 px-4 text-slate-600">{system.nps_p1.toFixed(1)}</td>
                    <td className="text-right py-3 px-4 font-medium text-slate-800">{system.nps_p2.toFixed(1)}</td>
                    <td className="text-right py-3 px-4">
                      <span className={`inline-flex items-center gap-1 font-medium ${
                        system.nps_change > 0 ? 'text-emerald-600' : system.nps_change < 0 ? 'text-red-600' : 'text-slate-400'
                      }`}>
                        {system.nps_change > 0 ? <ArrowUpRight className="w-4 h-4" /> : 
                         system.nps_change < 0 ? <ArrowDownRight className="w-4 h-4" /> : null}
                        {system.nps_change > 0 ? '+' : ''}{system.nps_change.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Топ роста и падения */}
      {selectedSystem === 'all' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-700">
                <TrendingUp className="w-5 h-5" />
                Наибольший рост NPS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topGrowth.map((system) => (
                  <div key={system.system} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                    <div>
                      <div className="font-medium text-slate-800">{system.system}</div>
                      <div className="text-xs text-slate-500">{system.total_p1} → {system.total_p2} оценок</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-emerald-700">+{system.nps_change.toFixed(1)}</div>
                      <div className="text-xs text-slate-500">{system.nps_p1} → {system.nps_p2}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <TrendingDown className="w-5 h-5" />
                Наибольшее снижение NPS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topDecline.map((system) => (
                  <div key={system.system} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <div className="font-medium text-slate-800">{system.system}</div>
                      <div className="text-xs text-slate-500">{system.total_p1} → {system.total_p2} оценок</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-700">{system.nps_change.toFixed(1)}</div>
                      <div className="text-xs text-slate-500">{system.nps_p1} → {system.nps_p2}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
