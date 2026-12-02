export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ParsedJoin {
  type: string;
  table: string;
  on?: string;
}

export interface ParsedQuery {
  queryType: string;
  tables: string[];
  columns: string[];
  joins: ParsedJoin[];
  whereConditions: string[];
  groupBy: string[];
  orderBy: string[];
  hasLimit: boolean;
  limitValue?: number;
  subqueriesCount: number;
  hasAggregations: boolean;
}

export interface PerformanceIssue {
  ruleId: string;
  issue: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  penalty: number;
  details: string;
  recommendation: string;
}

export interface CostEstimate {
  executionCost: number;
  complexity: 'Low' | 'Medium' | 'High' | 'Critical';
  tableScans: number;
  joinCost: number;
  scanProbability: number;
  expectedLatency: string;
  ioBufferImpact: string;
}

export interface IndexRecommendationItem {
  indexName: string;
  tableName: string;
  columns: string[];
  sql: string;
  type: string;
  reason: string;
  expectedImprovement: string;
  impactScore: number;
}

export interface QueryRewriteResult {
  originalQuery: string;
  optimizedQuery: string;
  improvementPercentage: number;
  changes: string[];
}

export interface AIExplanation {
  summary: string;
  executionPlanWalkthrough: string;
  bottlenecksDeepDive: string;
  optimizationRationale: string;
  seniorEngineerTips: string[];
}

export interface QueryAnalyzeResponse {
  historyId?: number;
  query: string;
  parsed: ParsedQuery;
  performanceScore: number;
  performanceCategory: 'Excellent' | 'Good' | 'Moderate' | 'Poor';
  issues: PerformanceIssue[];
  cost: CostEstimate;
  indexRecommendations: IndexRecommendationItem[];
  rewrite: QueryRewriteResult;
  explanation: AIExplanation;
  analyzedAt: string;
}

export interface HistoryItem {
  id: number;
  query_text: string;
  query_type: string;
  performance_score: number;
  performance_category: string;
  execution_cost: number;
  complexity: string;
  improvement_pct: number;
  created_at: string;
}

export interface NormalizeViolation {
  normalForm: string;
  attribute: string;
  cause: string;
  ruleExplanation: string;
}

export interface DecomposedTable {
  tableName: string;
  primaryKey: string[];
  foreignKeys: string[];
  attributes: string[];
}

export interface NormalizeResponse {
  originalRelation: string;
  tableName: string;
  attributes: string[];
  currentNormalForm: string;
  is1NF: boolean;
  is2NF: boolean;
  is3NF: boolean;
  candidateKeys: string[];
  functionalDependencies: string[];
  violations: NormalizeViolation[];
  explanation: string;
  correctedTables: DecomposedTable[];
  sqlDdl: string;
}

export interface ReportItem {
  id: number;
  user_id: number;
  query_history_id?: number;
  report_title: string;
  summary?: string;
  report_data: any;
  pdf_url?: string;
  created_at: string;
}

export interface DashboardSummary {
  totalQueries: number;
  avgScore: number;
  totalRecommendations: number;
  optimizedQueriesCount: number;
  savedReportsCount: number;
  activityChart: { date: string; count: number; avgScore: number }[];
  queryTypeChart: { name: string; value: number }[];
  performanceTrends: { date: string; score: number; cost: number }[];
  scoreDistribution: { range: string; count: number }[];
}
