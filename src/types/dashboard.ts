export interface PeriodMetrics {
  total: number;
  detractors: number;
  neutral: number;
  promoters: number;
  nps: number;
  score_distribution: {
    '0-6': number;
    '7-8': number;
    '9-10': number;
  };
  detractors_pct: number;
  neutral_pct: number;
  promoters_pct: number;
}

export interface SystemComparison {
  system: string;
  total_p1: number;
  total_p2: number;
  nps_p1: number;
  nps_p2: number;
  nps_change: number;
  detractors_pct_p1: number;
  detractors_pct_p2: number;
  neutral_pct_p1: number;
  neutral_pct_p2: number;
  promoters_pct_p1: number;
  promoters_pct_p2: number;
  score_dist_p1: {
    '0-6': number;
    '7-8': number;
    '9-10': number;
  };
  score_dist_p2: {
    '0-6': number;
    '7-8': number;
    '9-10': number;
  };
}

export interface MonthlyData {
  period: string;
  month: number;
  month_name: string;
  system: string;
  total: number;
  detractors: number;
  neutral: number;
  promoters: number;
  nps: number;
}

export interface CategoryComparison {
  category: string;
  count_p1: number;
  count_p2: number;
  change: number;
  change_pct: number;
  avg_score_p1: number;
  avg_score_p2: number;
}

export interface DashboardData {
  overall: {
    p1: PeriodMetrics;
    p2: PeriodMetrics;
  };
  systems: SystemComparison[];
  monthly_overall: MonthlyData[];
  monthly_by_system: MonthlyData[];
  negative_categories: CategoryComparison[];
  positive_categories: CategoryComparison[];
  system_categories_p1: Record<string, Record<string, number>>;
  system_categories_p2: Record<string, Record<string, number>>;
  metadata: {
    period1: string;
    period2: string;
    total_records_p1: number;
    total_records_p2: number;
  };
}

export interface TrendsData {
  negative: Record<string, {
    period1: {
      top_words: [string, number][];
      top_bigrams: [string, number][];
    };
    period2: {
      top_words: [string, number][];
      top_bigrams: [string, number][];
    };
  }>;
  positive: Record<string, {
    period1: {
      top_words: [string, number][];
      top_bigrams: [string, number][];
    };
    period2: {
      top_words: [string, number][];
      top_bigrams: [string, number][];
    };
  }>;
}
