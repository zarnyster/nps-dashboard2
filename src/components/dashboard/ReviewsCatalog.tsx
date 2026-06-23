import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronLeft, ChevronRight, Search, Filter, Loader2, MessageSquare, X } from 'lucide-react';

interface Review {
  d: string; y: number; m: number;
  s: string; e: string;
  sc: number; st: string;
  c: string; cat: string;
}

interface ReviewsMeta {
  systems: string[];
  categories: string[];
  years: number[];
  months: { year: number; month: number }[];
  scores: number[];
  totalCount: number;
}

const MONTHS_RU: Record<number, string> = {
  1: 'Янв', 2: 'Фев', 3: 'Мар', 4: 'Апр', 5: 'Май', 6: 'Июн',
  7: 'Июл', 8: 'Авг', 9: 'Сен', 10: 'Окт', 11: 'Ноя', 12: 'Дек'
};

const SCORE_COLORS: Record<number, string> = {
  0: 'bg-red-100 text-red-800', 1: 'bg-red-100 text-red-800', 2: 'bg-red-100 text-red-800',
  3: 'bg-red-100 text-red-800', 4: 'bg-red-100 text-red-800', 5: 'bg-red-100 text-red-800', 6: 'bg-red-100 text-red-800',
  7: 'bg-amber-100 text-amber-800', 8: 'bg-amber-100 text-amber-800',
  9: 'bg-emerald-100 text-emerald-800', 10: 'bg-emerald-100 text-emerald-800'
};

export function ReviewsCatalog() {
  const [meta, setMeta] = useState<ReviewsMeta | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [filterSystem, setFilterSystem] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterScore, setFilterScore] = useState('all');
  const [filterScoreType, setFilterScoreType] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 25;

  // Load data
  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        const [metaRes, dataRes] = await Promise.all([
          fetch('/data/reviews_meta.json'),
          fetch('/data/reviews.json')
        ]);
        if (cancelled) return;
        const metaData = await metaRes.json();
        const rawData = await dataRes.json();
        
        // Convert compact format
        const rows: any[][] = rawData.data;
        const parsed: Review[] = rows.map((row) => ({
          d: row[0], y: row[1], m: row[2], s: row[3], e: row[4],
          sc: row[5], st: row[6] === 'Д' ? 'Детрактор (0-6)' : row[6] === 'Н' ? 'Нейтральный (7-8)' : 'Промоутер (9-10)',
          c: row[7], cat: row[8]
        }));
        
        if (!cancelled) {
          setMeta(metaData);
          setReviews(parsed);
          setLoading(false);
        }
      } catch (err) {
        console.error('Load error:', err);
        if (!cancelled) setLoading(false);
      }
    }
    loadData();
    return () => { cancelled = true; };
  }, []);

  // Filter reviews
  const filteredReviews = useMemo(() => {
    let result = reviews;
    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      result = result.filter(r => r.c.toLowerCase().includes(search));
    }
    if (filterSystem !== 'all') result = result.filter(r => r.s === filterSystem);
    if (filterCategory !== 'all') result = result.filter(r => r.cat === filterCategory);
    if (filterScore !== 'all') result = result.filter(r => r.sc === parseInt(filterScore));
    if (filterScoreType !== 'all') result = result.filter(r => r.st === filterScoreType);
    if (filterYear !== 'all') result = result.filter(r => r.y === parseInt(filterYear));
    if (filterMonth !== 'all') result = result.filter(r => r.m === parseInt(filterMonth));
    return result;
  }, [reviews, searchText, filterSystem, filterCategory, filterScore, filterScoreType, filterYear, filterMonth]);

  // Paginated
  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / PAGE_SIZE));
  const paginatedReviews = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredReviews.slice(start, start + PAGE_SIZE);
  }, [filteredReviews, currentPage]);

  useEffect(() => { setCurrentPage(1); }, [searchText, filterSystem, filterCategory, filterScore, filterScoreType, filterYear, filterMonth]);

  const clearFilters = useCallback(() => {
    setSearchText(''); setFilterSystem('all'); setFilterCategory('all');
    setFilterScore('all'); setFilterScoreType('all'); setFilterYear('all'); setFilterMonth('all');
  }, []);

  const activeFiltersCount = [filterSystem, filterCategory, filterScore, filterScoreType, filterYear, filterMonth].filter(f => f !== 'all').length + (searchText.trim() ? 1 : 0);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
        <p className="text-slate-500">Загрузка отзывов...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Каталог отзывов</h2>
          <p className="text-sm text-slate-500 mt-1">
            {filteredReviews.length.toLocaleString()} из {meta?.totalCount.toLocaleString()} отзывов
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className={activeFiltersCount > 0 ? 'border-blue-300 bg-blue-50' : ''}>
            <Filter className="w-4 h-4 mr-2" />
            Фильтры
            {activeFiltersCount > 0 && <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-700">{activeFiltersCount}</Badge>}
          </Button>
          {activeFiltersCount > 0 && <Button variant="ghost" size="sm" onClick={clearFilters}><X className="w-4 h-4 mr-1" />Сбросить</Button>}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input placeholder="Поиск по тексту отзыва..." value={searchText} onChange={(e) => setSearchText(e.target.value)} className="pl-10" />
      </div>

      {/* Filters */}
      {showFilters && (
        <Card><CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-600 mb-1 block">Система</label>
              <Select value={filterSystem} onValueChange={setFilterSystem}>
                <SelectTrigger><SelectValue placeholder="Все системы" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все системы</SelectItem>
                  {meta?.systems.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 mb-1 block">Категория</label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger><SelectValue placeholder="Все категории" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все категории</SelectItem>
                  {meta?.categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 mb-1 block">Тип оценки</label>
              <Select value={filterScoreType} onValueChange={setFilterScoreType}>
                <SelectTrigger><SelectValue placeholder="Все типы" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все типы</SelectItem>
                  <SelectItem value="Детрактор (0-6)">Детрактор (0-6)</SelectItem>
                  <SelectItem value="Нейтральный (7-8)">Нейтральный (7-8)</SelectItem>
                  <SelectItem value="Промоутер (9-10)">Промоутер (9-10)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 mb-1 block">Оценка</label>
              <Select value={filterScore} onValueChange={setFilterScore}>
                <SelectTrigger><SelectValue placeholder="Все оценки" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все оценки</SelectItem>
                  {meta?.scores.map(s => <SelectItem key={s} value={String(s)}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 mb-1 block">Год</label>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger><SelectValue placeholder="Все годы" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все годы</SelectItem>
                  {meta?.years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 mb-1 block">Месяц</label>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger><SelectValue placeholder="Все месяцы" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все месяцы</SelectItem>
                  {meta?.months.map(({ year, month }) => (
                    <SelectItem key={`${year}-${month}`} value={String(month)}>{MONTHS_RU[month]} {year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent></Card>
      )}

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Отзывы ({filteredReviews.length.toLocaleString()})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredReviews.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Нет отзывов по выбранным фильтрам</p>
              <Button variant="link" onClick={clearFilters} className="mt-2">Сбросить фильтры</Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Оценка</TableHead>
                      <TableHead className="w-24">Дата</TableHead>
                      <TableHead>Комментарий</TableHead>
                      <TableHead className="w-32">Система</TableHead>
                      <TableHead className="w-32">Категория</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedReviews.map((review, idx) => (
                      <TableRow key={idx} className="hover:bg-slate-50">
                        <TableCell><Badge className={`${SCORE_COLORS[review.sc]} font-bold`}>{review.sc}</Badge></TableCell>
                        <TableCell className="text-sm text-slate-500 whitespace-nowrap">{review.d}</TableCell>
                        <TableCell className="text-sm max-w-md">
                          <p className="line-clamp-3" title={review.c}>{review.c}</p>
                          {review.e && <span className="text-xs text-slate-400 mt-1 block">{review.e}</span>}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{review.s}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-xs ${
                            review.sc >= 9 ? 'border-emerald-300 text-emerald-700 bg-emerald-50' : 
                            review.sc <= 6 ? 'border-red-300 text-red-700 bg-red-50' : 
                            'border-amber-300 text-amber-700 bg-amber-50'
                          }`}>{review.cat}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                <div className="text-sm text-slate-500">
                  Страница {currentPage} из {totalPages} · Показано {Math.min(currentPage * PAGE_SIZE, filteredReviews.length)} из {filteredReviews.length}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}><ChevronLeft className="w-4 h-4" /></Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    if (totalPages > 5 && currentPage > 3) pageNum = Math.min(currentPage - 2 + i, totalPages - 4 + i);
                    if (pageNum < 1 || pageNum > totalPages) return null;
                    return <Button key={pageNum} variant={currentPage === pageNum ? 'default' : 'outline'} size="sm" className="w-9 h-9 p-0" onClick={() => setCurrentPage(pageNum)}>{pageNum}</Button>;
                  })}
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}><ChevronRight className="w-4 h-4" /></Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
