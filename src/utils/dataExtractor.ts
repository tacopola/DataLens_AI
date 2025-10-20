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
    }
  >;
  missing: Record<string, { missing: number; percent: number }>;
  topN: Record<string, { value: string; count: number; percent: number }[]>;
  distribution: Record<
    string,
    | { range: string; count: number; percent: number }[]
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
  };
  highlights: string[];
  trends?: Record<string, number>;
  columnStats: Record<string, ColumnStats>;
  dataQuality: {
    score: number;
    issues: string[];
  };
}

export function detectOutliers(
  values: number[],
  method: "iqr" | "zscore" = "iqr"
): {
  outliers: number[];
  bounds: [number, number];
  details: { value: number; index: number; deviation: number }[];
} {
  if (values.length < 3) return { outliers: [], bounds: [0, 0], details: [] };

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

    return { outliers, bounds: [lowerBound, upperBound], details };
  } else {
    //z-score method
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

    return { outliers, bounds: [mean - 2.5 * std, mean + 2.5 * std], details };
  }
}

export async function parseFile(file: File): Promise<DataRow[]> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  try {
    if (extension === "csv") {
      return new Promise((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true, //auto-detect types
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

// Improved column type detection
function detectColumnType(values: unknown[]): ColumnStats["type"] {
  const nonNullValues = values.filter((v) => v != null && v !== "");

  if (nonNullValues.length === 0) return "categorical";

  // Check for dates
  const dateCount = nonNullValues.filter((v) => {
    if (typeof v === "string") {
      return !isNaN(Date.parse(v)) || /^\d{4}-\d{2}-\d{2}/.test(v);
    }
    return v instanceof Date;
  }).length;

  if (dateCount / nonNullValues.length > 0.8) return "date";

  // Check for numbers
  const numericCount = nonNullValues.filter((v) => {
    const s = String(v);
    return s !== "" && !isNaN(Number(s));
  }).length;
  if (numericCount / nonNullValues.length > 0.8) return "numeric";

  // Check for boolean
  const booleanCount = nonNullValues.filter((v) => {
    if (typeof v === "boolean") return true;
    const s = String(v).toLowerCase();
    return s === "true" || s === "false";
  }).length;
  if (booleanCount / nonNullValues.length > 0.9) return "boolean";

  return "categorical";
}

// Enhanced distribution with better binning strategy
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

    // Use Sturges' formula for bin count
    const binCount = Math.min(10, Math.ceil(Math.log2(values.length)) + 1);
    const range = max - min;
    const binSize = range / binCount || 1;
    const bins: { range: string; count: number; percent: number }[] = [];

    for (let i = 0; i < binCount; i++) {
      const start = min + i * binSize;
      const end = start + binSize;
      const label = `${start.toFixed(2)}–${end.toFixed(2)}`;
      const count = values.filter((v) => v >= start && v < end).length;
      bins.push({
        range: label,
        count,
        percent: (count / values.length) * 100,
      });
    }

    return bins;
  } else {
    // For categorical data, use breakdown
    return extractBreakdown(data, column);
  }
}

// Enhanced topN with percentages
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

// Improved trend detection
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

// Enhanced breakdown with better formatting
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

  // Group others if needed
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

// Main insights function with comprehensive analysis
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
    outliers: { details: [], summary: {} },
    highlights: [],
    trends: {},
    columnStats: {},
    dataQuality: { score: 0, issues: [] },
  };

  // First pass: column statistics and type detection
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

    // Missing data analysis
    if (missing > 0) {
      insights.missing[col] = {
        missing,
        percent: +((missing / data.length) * 100).toFixed(2),
      };
    }
  }

  // Numeric columns analysis
  const numericCols = columns.filter(
    (col) => insights.columnStats[col].type === "numeric"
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

    insights.summary[col] = { count, mean, median, min, max, std, q1, q3 };

    // Enhanced outlier detection using detectOutliers
    const outlierResult = detectOutliers(values, "iqr");
    if (outlierResult.outliers.length > 0) {
      insights.outliers.summary[col] = outlierResult.outliers.length;

      // Push detailed outlier records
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

      // Add top extreme examples to highlights
      const extremeOutliers = outlierResult.details
        .sort((a, b) => b.deviation - a.deviation)
        .slice(0, 3);
      if (extremeOutliers.length > 0) {
        insights.highlights.push(
          `Extreme outliers in ${col}: ${extremeOutliers.map((o) => o.value.toFixed(2)).join(", ")}`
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

  // Categorical columns analysis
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

    // Check for high cardinality
    if (insights.columnStats[col].unique > 100) {
      insights.highlights.push(
        `${col} has high cardinality (${insights.columnStats[col].unique} unique values)`
      );
    }
  }

  // Enhanced correlation analysis
  insights.correlation = {};
  for (const col1 of numericCols) {
    insights.correlation[col1] = {};
    for (const col2 of numericCols) {
      if (col1 === col2) {
        insights.correlation[col1][col2] = 1;
        continue;
      }

      // Align arrays by index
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

      if (alignedX.length < 2) {
        insights.correlation[col1][col2] = 0;
        continue;
      }

      const meanX = alignedX.reduce((a, b) => a + b, 0) / alignedX.length;
      const meanY = alignedY.reduce((a, b) => a + b, 0) / alignedY.length;

      const numerator = alignedX.reduce(
        (sum, __, i) => sum + (alignedX[i] - meanX) * (alignedY[i] - meanY),
        0
      );
      const denominator = Math.sqrt(
        alignedX.reduce((sum, v) => sum + (v - meanX) ** 2, 0) *
          alignedY.reduce((sum, v) => sum + (v - meanY) ** 2, 0)
      );

      insights.correlation[col1][col2] = denominator
        ? +(numerator / denominator).toFixed(3)
        : 0;
    }
  }

  // Data quality assessment
  const missingColumns = Object.keys(insights.missing);
  const qualityIssues: string[] = [];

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

  insights.dataQuality = {
    score: Math.max(
      0,
      100 - (missingColumns.length * 5 + insights.anomalies.length * 3)
    ),
    issues: qualityIssues,
  };

  // Final highlights
  if (missingColumns.length > 0) {
    insights.highlights.push(
      `${missingColumns.length} column(s) have missing data`
    );
  }

  if (insights.anomalies.length > 0) {
    const highAnomalies = insights.anomalies.filter(
      (a) => a.severity === "high"
    ).length;
    insights.highlights.push(
      `${insights.anomalies.length} column(s) show outliers (${highAnomalies} critical)`
    );
  }

  // Add data quality highlight
  if (insights.dataQuality.score < 80) {
    insights.highlights.push(
      `Data quality score: ${insights.dataQuality.score.toFixed(0)}/100 - needs attention`
    );
  }

  return insights;
}
