import * as XLSX from "xlsx";
import Papa from "papaparse";

export interface DataRow {
  [key: string]: string | number | null | undefined;
}

export interface ColumnStats {
  type: "numeric" | "categorical" | "date" | "boolean";
  count: number;
  unique: number;
  missing: number;
  missingPercent: number;
}

export interface OutlierDetails {
  column: string;
  value: number;
  index: number;
  deviation: number;
  method: "iqr" | "zscore";
}

export interface AdvancedStats {
  skewness: number;
  kurtosis: number;
  cv: number;
  mode: number;
  entropy?: number;
}

export interface TimeSeriesInsight {
  period: string;
  trend: number;
  seasonality: number;
  volatility: number;
}

export interface ClusterInsight {
  cluster: number;
  size: number;
  centroid: number;
  features: string[];
}

export interface DataInsights {
  summary: Record<
    string,
    {
      count: number;
      mean: number;
      median: number;
      min: number;
      max: number;
      std?: number;
      q1: number;
      q3: number;
      advanced?: AdvancedStats;
    }
  >;
  missing: Record<string, { missing: number; percent: number }>;
  topN: Record<string, { value: string; count: number; percent: number }[]>;
  distribution: Record<
    string,
    | { range: string; count: number; percent: number; mean?: number }[]
    | { label: string; value: number; count: number }[]
  >;
  correlation: Record<string, Record<string, number>>;
  anomalies: {
    column: string;
    message: string;
    severity: "low" | "medium" | "high";
  }[];
  outliers: {
    details: OutlierDetails[];
    summary: Record<string, number>;
    cleanedData: DataRow[];
  };
  highlights: string[];
  trends?: Record<string, number>;
  columnStats: Record<string, ColumnStats>;
  dataQuality: {
    score: number;
    issues: string[];
  };
  timeSeries?: Record<string, TimeSeriesInsight>;
  clusters?: ClusterInsight[];
  pairwiseCorrelations: { col1: string; col2: string; correlation: number }[];
  predictiveInsights: {
    column: string;
    rSquared?: number;
    significantPredictors?: string[];
  }[];
}

export function detectOutliers(
  values: number[],
  method: "iqr" | "zscore" | "isolation" = "iqr"
): {
  outliers: number[];
  bounds: [number, number];
  details: { value: number; index: number; deviation: number }[];
  cleanedValues: number[];
} {
  if (values.length < 3)
    return { outliers: [], bounds: [0, 0], details: [], cleanedValues: values };

  const sorted = [...values].sort((a, b) => a - b);

  if (method === "iqr") {
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const outliers = values.filter((v) => v < lowerBound || v > upperBound);
    const details = values
      .map((value, index) => ({
        value,
        index,
        deviation: Math.abs(value - (q1 + q3) / 2),
      }))
      .filter((item) => item.value < lowerBound || item.value > upperBound);

    const cleanedValues = values.filter(
      (v) => v >= lowerBound && v <= upperBound
    );

    return {
      outliers,
      bounds: [lowerBound, upperBound],
      details,
      cleanedValues,
    };
  } else if (method === "zscore") {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const std = Math.sqrt(
      values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) /
        values.length
    );

    const outliers = values.filter((v) => Math.abs((v - mean) / std) > 2.5);
    const details = values
      .map((value, index) => ({
        value,
        index,
        deviation: Math.abs((value - mean) / std),
      }))
      .filter((item) => Math.abs(item.deviation) > 2.5);

    const cleanedValues = values.filter(
      (v) => Math.abs((v - mean) / std) <= 2.5
    );

    return {
      outliers,
      bounds: [mean - 2.5 * std, mean + 2.5 * std],
      details,
      cleanedValues,
    };
  } else {
    const sampleSize = Math.min(100, Math.floor(values.length * 0.1));
    const thresholds: number[] = [];

    for (let i = 0; i < 10; i++) {
      const sample = [...values]
        .sort(() => Math.random() - 0.5)
        .slice(0, sampleSize);
      const q1 = sample[Math.floor(sample.length * 0.25)];
      const q3 = sample[Math.floor(sample.length * 0.75)];
      thresholds.push(q1 - 1.5 * (q3 - q1));
      thresholds.push(q3 + 1.5 * (q3 - q1));
    }

    const lowerBound = Math.min(...thresholds);
    const upperBound = Math.max(...thresholds);
    const outliers = values.filter((v) => v < lowerBound || v > upperBound);
    const details = values
      .map((value, index) => ({
        value,
        index,
        deviation: Math.abs(value - (lowerBound + upperBound) / 2),
      }))
      .filter((item) => item.value < lowerBound || item.value > upperBound);

    const cleanedValues = values.filter(
      (v) => v >= lowerBound && v <= upperBound
    );

    return {
      outliers,
      bounds: [lowerBound, upperBound],
      details,
      cleanedValues,
    };
  }
}

export function calculateAdvancedStats(values: number[]): AdvancedStats {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(
    values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) /
      values.length
  );

  const skewness =
    values.reduce((acc, val) => acc + Math.pow((val - mean) / std, 3), 0) /
    values.length;

  const kurtosis =
    values.reduce((acc, val) => acc + Math.pow((val - mean) / std, 4), 0) /
      values.length -
    3;

  const cv = std / mean;

  const frequency: Record<number, number> = {};
  values.forEach((v) => (frequency[v] = (frequency[v] || 0) + 1));
  const mode = parseFloat(
    Object.keys(frequency).reduce((a, b) =>
      frequency[parseFloat(a)] > frequency[parseFloat(b)] ? a : b
    )
  );

  return { skewness, kurtosis, cv, mode };
}

export async function parseFile(file: File): Promise<DataRow[]> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  try {
    if (extension === "csv") {
      return new Promise((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
          complete: (results) => {
            if (results.errors.length > 0) {
              console.warn("CSV parsing warnings:", results.errors);
            }
            resolve(results.data as DataRow[]);
          },
          error: (err) =>
            reject(new Error(`CSV parsing failed: ${err.message}`)),
        });
      });
    }

    if (extension === "xlsx" || extension === "xls") {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: true,
        cellText: false,
      });

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, {
        raw: false,
        dateNF: "yyyy-mm-dd",
      }) as DataRow[];

      return data;
    }

    throw new Error(
      "Unsupported file format. Please upload CSV or Excel files."
    );
  } catch (error) {
    throw new Error(
      `Failed to parse file: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

function detectColumnType(values: unknown[]): ColumnStats["type"] {
  const nonNullValues = values.filter((v) => v != null && v !== "");

  if (nonNullValues.length === 0) return "categorical";

  const dateCount = nonNullValues.filter((v) => {
    if (typeof v === "string") {
      return !isNaN(Date.parse(v)) || /^\d{4}-\d{2}-\d{2}/.test(v);
    }
    return v instanceof Date;
  }).length;

  if (dateCount / nonNullValues.length > 0.8) return "date";

  const numericCount = nonNullValues.filter((v) => {
    const s = String(v);
    return s !== "" && !isNaN(Number(s));
  }).length;
  if (numericCount / nonNullValues.length > 0.8) return "numeric";

  const booleanCount = nonNullValues.filter((v) => {
    if (typeof v === "boolean") return true;
    const s = String(v).toLowerCase();
    return s === "true" || s === "false";
  }).length;
  if (booleanCount / nonNullValues.length > 0.9) return "boolean";

  return "categorical";
}

export function extractDistribution(
  data: DataRow[],
  column: string,
  type: ColumnStats["type"] = "numeric"
) {
  if (type === "numeric") {
    const values = data.map((r) => Number(r[column])).filter((v) => !isNaN(v));
    if (!values.length) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);

    const q1 = values.sort((a, b) => a - b)[Math.floor(values.length * 0.25)];
    const q3 = values.sort((a, b) => a - b)[Math.floor(values.length * 0.75)];
    const iqr = q3 - q1;
    const binWidth = (2 * iqr) / Math.pow(values.length, 1 / 3);
    const binCount =
      binWidth > 0 ? Math.min(20, Math.ceil((max - min) / binWidth)) : 10;
    const actualBinCount = Math.max(5, Math.min(15, binCount));
    const binSize = (max - min) / actualBinCount || 1;

    const bins: {
      range: string;
      count: number;
      percent: number;
      mean: number;
    }[] = [];

    for (let i = 0; i < actualBinCount; i++) {
      const start = min + i * binSize;
      const end = start + binSize;
      const binValues = values.filter((v) => v >= start && v < end);
      const label = `${start.toFixed(2)} – ${end.toFixed(2)}`;
      bins.push({
        range: label,
        count: binValues.length,
        percent: (binValues.length / values.length) * 100,
        mean:
          binValues.length > 0
            ? binValues.reduce((a, b) => a + b, 0) / binValues.length
            : 0,
      });
    }

    return bins;
  } else {
    return extractBreakdown(data, column);
  }
}

export function extractTopN(data: DataRow[], column: string, n = 5) {
  const freq: Record<string, number> = {};
  const total = data.length;

  for (const row of data) {
    const value = row[column]?.toString() || "Unknown";
    freq[value] = (freq[value] || 0) + 1;
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([value, count]) => ({
      value,
      count,
      percent: (count / total) * 100,
    }));
}

export function extractTrends(data: DataRow[], column: string): number {
  const values = data.map((r) => Number(r[column])).filter((v) => !isNaN(v));
  if (values.length < 3) return 0;

  const n = values.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const y = values;

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, _, i) => acc + x[i] * y[i], 0);
  const sumXX = x.reduce((acc, val) => acc + val * val, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  return isNaN(slope) ? 0 : slope;
}

export function extractBreakdown(data: DataRow[], column: string, limit = 10) {
  const freq: Record<string, number> = {};
  for (const row of data) {
    const value = row[column]?.toString() || "Unknown";
    freq[value] = (freq[value] || 0) + 1;
  }

  const total = data.length;
  const entries = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);

  if (Object.keys(freq).length > limit) {
    const otherCount =
      total - entries.reduce((sum, [, count]) => sum + count, 0);
    entries.push(["Other", otherCount]);
  }

  return entries.map(([label, count]) => ({
    label,
    value: (count / total) * 100,
    count,
  }));
}

function calculateCorrelationMatrix(data: DataRow[], numericCols: string[]) {
  const matrix: Record<string, Record<string, number>> = {};

  for (const col1 of numericCols) {
    matrix[col1] = {};

    for (const col2 of numericCols) {
      if (col1 === col2) {
        matrix[col1][col2] = 1;
        continue;
      }

      const alignedX: number[] = [];
      const alignedY: number[] = [];

      for (let i = 0; i < data.length; i++) {
        const xVal = Number(data[i][col1]);
        const yVal = Number(data[i][col2]);
        if (!isNaN(xVal) && !isNaN(yVal)) {
          alignedX.push(xVal);
          alignedY.push(yVal);
        }
      }

      if (alignedX.length < 3) {
        matrix[col1][col2] = 0;
        continue;
      }

      const n = alignedX.length;
      const meanX = alignedX.reduce((a, b) => a + b, 0) / n;
      const meanY = alignedY.reduce((a, b) => a + b, 0) / n;

      const numerator = alignedX.reduce(
        (sum, _, i) => sum + (alignedX[i] - meanX) * (alignedY[i] - meanY),
        0
      );
      const denomX = alignedX.reduce(
        (sum, v) => sum + Math.pow(v - meanX, 2),
        0
      );
      const denomY = alignedY.reduce(
        (sum, v) => sum + Math.pow(v - meanY, 2),
        0
      );

      const correlation =
        denomX && denomY ? numerator / Math.sqrt(denomX * denomY) : 0;
      matrix[col1][col2] = +correlation.toFixed(3);
    }
  }

  return { matrix };
}

export function extractInsights(data: DataRow[]): DataInsights {
  if (!data.length) {
    throw new Error("No data available for analysis");
  }

  const columns = Object.keys(data[0] || {});
  const insights: DataInsights = {
    summary: {},
    missing: {},
    topN: {},
    distribution: {},
    correlation: {},
    anomalies: [],
    outliers: { details: [], summary: {}, cleanedData: [] },
    highlights: [],
    trends: {},
    columnStats: {},
    dataQuality: { score: 0, issues: [] },
    pairwiseCorrelations: [],
    predictiveInsights: [],
  };

  for (const col of columns) {
    const values = data.map((r) => r[col]);
    const nonNullValues = values.filter((v) => v != null && v !== "");
    const missing = data.length - nonNullValues.length;
    const uniqueValues = new Set(nonNullValues.map((v) => v?.toString())).size;
    const type = detectColumnType(values);

    insights.columnStats[col] = {
      type,
      count: nonNullValues.length,
      unique: uniqueValues,
      missing,
      missingPercent: (missing / data.length) * 100,
    };

    if (missing > 0) {
      insights.missing[col] = {
        missing,
        percent: +((missing / data.length) * 100).toFixed(2),
      };
    }
  }

  const numericCols = columns.filter(
    (col) => insights.columnStats[col].type === "numeric"
  );

  const { matrix: correlationMatrix } = calculateCorrelationMatrix(
    data,
    numericCols
  );
  insights.correlation = correlationMatrix;

  const pairwise: { col1: string; col2: string; correlation: number }[] = [];
  for (const col1 of numericCols) {
    for (const col2 of numericCols) {
      if (col1 < col2) {
        pairwise.push({
          col1,
          col2,
          correlation: correlationMatrix[col1][col2],
        });
      }
    }
  }
  insights.pairwiseCorrelations = pairwise.sort(
    (a, b) => Math.abs(b.correlation) - Math.abs(a.correlation)
  );

  for (const col of numericCols) {
    const values = data.map((r) => Number(r[col])).filter((v) => !isNaN(v));
    if (!values.length) continue;

    const count = values.length;
    const mean = values.reduce((a, b) => a + b, 0) / count;
    const sorted = [...values].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / count;
    const std = Math.sqrt(variance);

    const advancedStats = calculateAdvancedStats(values);

    insights.summary[col] = {
      count,
      mean,
      median,
      min,
      max,
      std,
      q1,
      q3,
      advanced: advancedStats,
    };

    const outlierResult = detectOutliers(values, "iqr");
    if (outlierResult.outliers.length > 0) {
      insights.outliers.summary[col] = outlierResult.outliers.length;

      outlierResult.details.forEach((d) => {
        insights.outliers.details.push({
          column: col,
          value: d.value,
          index: d.index,
          deviation: d.deviation,
          method: "iqr",
        });
      });

      const severity =
        outlierResult.outliers.length > values.length * 0.1
          ? "high"
          : outlierResult.outliers.length > values.length * 0.05
            ? "medium"
            : "low";

      insights.anomalies.push({
        column: col,
        message: `${outlierResult.outliers.length} outliers in ${col} (${((outlierResult.outliers.length / values.length) * 100).toFixed(1)}% of data). Range: [${outlierResult.bounds[0].toFixed(2)}, ${outlierResult.bounds[1].toFixed(2)}]`,
        severity,
      });

      if (advancedStats.skewness > 1) {
        insights.highlights.push(
          `${col} is highly right-skewed (skewness: ${advancedStats.skewness.toFixed(2)})`
        );
      } else if (advancedStats.skewness < -1) {
        insights.highlights.push(
          `${col} is highly left-skewed (skewness: ${advancedStats.skewness.toFixed(2)})`
        );
      }

      if (advancedStats.kurtosis > 3) {
        insights.highlights.push(
          `${col} has heavy tails (kurtosis: ${advancedStats.kurtosis.toFixed(2)})`
        );
      }
    }

    insights.distribution[col] = extractDistribution(data, col, "numeric");
    insights.trends![col] = extractTrends(data, col);

    const slope = insights.trends![col];
    if (Math.abs(slope) > 0.05) {
      insights.highlights.push(
        `${col} shows a ${slope > 0 ? "rising" : "falling"} trend (slope: ${slope.toFixed(3)})`
      );
    }
  }

  insights.outliers.cleanedData = [...data];
  const outlierIndices = new Set(insights.outliers.details.map((d) => d.index));
  insights.outliers.cleanedData = data.filter(
    (_, index) => !outlierIndices.has(index)
  );

  const categoricalCols = columns.filter(
    (col) => insights.columnStats[col].type === "categorical"
  );

  for (const col of categoricalCols) {
    const top = extractTopN(data, col);
    insights.topN[col] = top;
    insights.distribution[col] = extractBreakdown(data, col);

    if (top[0]) {
      const topShare = top[0].percent;
      if (topShare > 60) {
        insights.highlights.push(
          `${col} is dominated by "${top[0].value}" (${topShare.toFixed(1)}%)`
        );
      }
    }

    if (insights.columnStats[col].unique > 100) {
      insights.highlights.push(
        `${col} has high cardinality (${insights.columnStats[col].unique} unique values)`
      );
    }
  }

  const qualityIssues: string[] = [];
  const missingColumns = Object.keys(insights.missing);

  if (missingColumns.length > 0) {
    qualityIssues.push(`${missingColumns.length} column(s) have missing data`);
  }

  if (insights.anomalies.length > 0) {
    qualityIssues.push(
      `${insights.anomalies.length} column(s) contain outliers`
    );
  }

  const highMissingCols = missingColumns.filter(
    (col) => insights.missing[col].percent > 20
  );
  if (highMissingCols.length > 0) {
    qualityIssues.push(
      `${highMissingCols.length} column(s) have >20% missing data`
    );
  }

  const constantCols = columns.filter(
    (col) =>
      insights.columnStats[col].unique === 1 &&
      insights.columnStats[col].count > 0
  );
  if (constantCols.length > 0) {
    qualityIssues.push(`${constantCols.length} column(s) have constant values`);
  }

  insights.dataQuality = {
    score: Math.max(
      0,
      100 -
        (missingColumns.length * 5 +
          insights.anomalies.length * 3 +
          constantCols.length * 10)
    ),
    issues: qualityIssues,
  };

  return insights;
}
