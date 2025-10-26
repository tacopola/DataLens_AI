"use client";
import { useState, useRef, useMemo, useEffect } from "react";
import { toast } from "sonner";
import {
  Upload,
  Sparkle,
  TrendUp,
  WarningCircle,
  CheckCircle,
  Lightbulb,
  Target,
  Clock,
  FileText,
  X,
  ChartBar,
  ChartLine,
  Funnel,
  Table,
  Calculator,
  FloppyDisk,
  FolderOpen,
  Spinner,
} from "phosphor-react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";

import {
  parseFile,
  extractInsights,
  DataRow,
  DataInsights,
} from "@/utils/dataExtractor";

type DistributionNumericItem = {
  range: string;
  count: number;
  percent: number;
  mean?: number;
};
type DistributionCategoricalItem = {
  label: string;
  value: number;
  count: number;
};
type DistributionItem = DistributionNumericItem | DistributionCategoricalItem;

const COLORS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#6366f1",
  "#ec4899",
];

const CHART_COLORS = {
  primary: "#3b82f6",
  secondary: "#ef4444",
  success: "#10b981",
  warning: "#f59e0b",
  grid: "#374151",
  tooltip: "#1f2937",
  outlier: "#dc2626",
  normal: "#3b82f6",
};

type TooltipEntry = {
  name?: string;
  value?: number | string;
  payload?: Record<string, unknown>;
  dataKey?: string | number;
  color?: string;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
};

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="font-semibold text-white">{`${label}`}</p>
        {payload.map((entry: TooltipEntry, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}:{" "}
            <span className="text-white">
              {typeof entry.value === "number"
                ? entry.value.toLocaleString()
                : entry.value}
              {entry.dataKey === "percentage" && "%"}
              {entry.dataKey === "value" && "%"}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const OutlierTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
}) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as {
      value: number;
      deviation?: number;
      index: number;
    };
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="font-semibold text-red-400">Outlier Detected</p>
        <p className="text-white">
          Value: <span className="text-red-300">{data.value}</span>
        </p>
        <p className="text-white">Deviation: {data.deviation?.toFixed(2)}</p>
        <p className="text-white">Row: {data.index + 1}</p>
      </div>
    );
  }
  return null;
};

interface BreakdownItem {
  name: string;
  value: number;
  count: number;
  fill: string;
}

type BreakdownView = "chart" | "table";

interface SavedAnalysis {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  metadata?: {
    fileName?: string;
    rows?: number;
    columns?: number;
    dataQualityScore?: number;
  };
  data?: DataRow[];
  insights?: DataInsights;
  aiSummary?: string;
}

interface AnalysisPanelProps {
  onAnalysisSaved?: () => void;
  showSavedAnalyses?: boolean;
  onShowSavedAnalysesChange?: (show: boolean) => void;
  savedAnalyses?: SavedAnalysis[];
  onLoadAnalysis?: (analysisId: string) => void;
  loadedAnalysis?: SavedAnalysis | null;
}

export default function AnalysisPanel({
  onAnalysisSaved,
  showSavedAnalyses,
  onShowSavedAnalysesChange,
  savedAnalyses = [],
  onLoadAnalysis,
  loadedAnalysis,
}: AnalysisPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [data, setData] = useState<DataRow[]>([]);
  const [insights, setInsights] = useState<DataInsights | null>(null);
  const [aiSummary, setAiSummary] = useState("");
  const [error, setError] = useState("");
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [showOutliers, setShowOutliers] = useState(true);
  const [breakdownView, setBreakdownView] = useState<BreakdownView>("chart");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (loadedAnalysis) {
      console.log("Loading analysis:", loadedAnalysis);
      setIsProcessing(true);
      setProgress(100);

      try {
        // Extract the actual data structure
        const analysisInsights = loadedAnalysis.data?.insights || null;
        const analysisSummary = loadedAnalysis.data?.aiSummary || "";

        if (!analysisInsights) {
          throw new Error("No insights found in the loaded analysis");
        }

        // Set the insights and summary
        setInsights(analysisInsights);
        setAiSummary(analysisSummary);

        // Set the first column as selected
        if (analysisInsights.columnStats) {
          const firstColumn = Object.keys(analysisInsights.columnStats)[0];
          if (firstColumn) {
            setSelectedColumn(firstColumn);
          }
        }

        setData([]);

        setIsProcessing(false);
        setError("");
      } catch (error) {
        console.error("Error loading analysis:", error);
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load analysis data"
        );
        setIsProcessing(false);
      }
    }
  }, [loadedAnalysis]);

  const showSuccessToast = (message: string) => {
    toast.success(message, {
      icon: <CheckCircle weight="fill" className="text-green-400" />,
    });
  };

  const showErrorToast = (message: string) => {
    toast.error(message, {
      icon: <WarningCircle weight="fill" className="text-red-400" />,
    });
  };

  const showLoadingToast = (message: string) => {
    return toast.loading(message, {
      icon: <Spinner className="animate-spin text-blue-400" />,
    });
  };

  const generateAISummary = async (
    parsedData: DataRow[],
    generatedInsights: DataInsights
  ): Promise<string> => {
    try {
      const columns = Object.keys(parsedData[0] || {});
      const numericCols = Object.keys(generatedInsights.summary || {});
      const categoricalCols = Object.keys(generatedInsights.topN || {});

      const prompt = `Analyze this dataset and provide a comprehensive 3-4 sentence summary:

Dataset Overview:
- Rows: ${parsedData.length}
- Columns: ${columns.join(", ")}
- Numeric Columns: ${numericCols.join(", ")}
- Categorical Columns: ${categoricalCols.join(", ")}

Key Findings:
${generatedInsights.highlights
  .slice(0, 5)
  .map((h) => `- ${h}`)
  .join("\n")}

Data Quality:
- Score: ${generatedInsights.dataQuality.score}/100
- Issues: ${generatedInsights.dataQuality.issues.length > 0 ? generatedInsights.dataQuality.issues.join(", ") : "None"}

Provide a professional summary highlighting:
1. Key patterns and trends
2. Data quality assessment
3. Notable insights and recommendations
4. Potential business implications`;

      const response = await fetch("/api/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) throw new Error("Failed to generate summary");
      const result = await response.json();
      return (
        result.summary ||
        "Analysis complete. Review the insights below for detailed findings."
      );
    } catch (err) {
      console.error("AI Summary Error:", err);
      return "Analysis complete. Review the detailed insights and visualizations below.";
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setIsProcessing(true);
    setProgress(0);
    setError("");
    setAiSummary("");
    setSelectedColumn("");

    try {
      setProgress(20);
      const parsedData = await parseFile(uploadedFile);

      if (parsedData.length === 0) {
        throw new Error("File appears to be empty or couldn't be parsed");
      }

      setProgress(40);
      setData(parsedData);

      setProgress(60);
      const generatedInsights = extractInsights(parsedData);
      setInsights(generatedInsights);

      const firstColumn = Object.keys(parsedData[0] || {})[0];
      setSelectedColumn(firstColumn);

      setProgress(80);
      const summary = await generateAISummary(parsedData, generatedInsights);
      setAiSummary(summary);

      setProgress(100);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to process file";
      setError(errorMessage);
      showErrorToast(errorMessage);
      console.error("Processing error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setData([]);
    setInsights(null);
    setAiSummary("");
    setError("");
    setProgress(0);
    setSelectedColumn("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Save analysis functionality
  const handleSaveAnalysis = async () => {
    if (!insights || !aiSummary) {
      setError("No analysis data to save");
      showErrorToast("No analysis data to save");
      return;
    }

    const loadingToast = showLoadingToast("Saving analysis...");
    setIsSaving(true);

    try {
      const analysisName = `Analysis_${file?.name || "dataset"}_${new Date().toLocaleDateString()}`;

      const response = await fetch("/api/analysis/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: analysisName,
          description: `Analysis of ${file?.name} with ${data.length} rows`,
          insights,
          aiSummary,
          metadata: {
            fileName: file?.name,
            rows: data.length,
            columns: data[0] ? Object.keys(data[0]).length : 0,
            dataQualityScore: insights.dataQuality.score,
          },
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save analysis");
      }

      setError("");

      // Call the parent callback to refresh the analyses list
      if (onAnalysisSaved) {
        onAnalysisSaved();
      }

      toast.dismiss(loadingToast);
      showSuccessToast("Analysis saved successfully!");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save analysis";
      setError(errorMessage);
      toast.dismiss(loadingToast);
      showErrorToast(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Load specific analysis
  const handleLoadAnalysis = async (analysisId: string) => {
    if (!onLoadAnalysis) return;

    setIsLoadingAnalysis(true);
    const loadingToast = showLoadingToast("Loading analysis...");

    try {
      await onLoadAnalysis(analysisId);
      toast.dismiss(loadingToast);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load analysis";
      setError(errorMessage);
      toast.dismiss(loadingToast);
      showErrorToast(errorMessage);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  // Format time ago for display
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} min ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} hour${Math.floor(diffInSeconds / 3600) > 1 ? "s" : ""} ago`;
    if (diffInSeconds < 2592000)
      return `${Math.floor(diffInSeconds / 86400)} day${Math.floor(diffInSeconds / 86400) > 1 ? "s" : ""} ago`;
    return `${Math.floor(diffInSeconds / 2592000)} month${Math.floor(diffInSeconds / 2592000) > 1 ? "s" : ""} ago`;
  };

  // Saved Analyses Modal Component
  const SavedAnalysesModal = () => {
    if (!showSavedAnalyses) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-neutral-800">
            <div>
              <h3 className="text-lg font-semibold">Saved Analyses</h3>
              <p className="text-sm text-neutral-400 mt-1">
                {savedAnalyses.length} analysis
                {savedAnalyses.length !== 1 ? "es" : ""} saved
              </p>
            </div>
            <button
              onClick={() =>
                onShowSavedAnalysesChange && onShowSavedAnalysesChange(false)
              }
              className="p-2 hover:bg-neutral-800 rounded-lg transition"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {savedAnalyses.length === 0 ? (
              <div className="text-center py-8 text-neutral-400">
                <FolderOpen size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-sm mb-2">No saved analyses yet</p>
                <p className="text-xs text-neutral-500">
                  Upload a file and save your first analysis to see it here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedAnalyses.map((analysis) => (
                  <div
                    key={analysis.id}
                    className="border border-neutral-800 rounded-lg p-4 hover:border-neutral-700 transition cursor-pointer group"
                    onClick={() => handleLoadAnalysis(analysis.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText
                            size={16}
                            className="text-neutral-400 group-hover:text-blue-400 transition"
                          />
                          <h4 className="font-semibold text-white group-hover:text-blue-400 transition">
                            {analysis.name}
                          </h4>
                        </div>
                        <p className="text-sm text-neutral-400 mb-2 line-clamp-2">
                          {analysis.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-neutral-500">
                          <span>
                            Created:{" "}
                            {new Date(analysis.createdAt).toLocaleDateString()}
                          </span>
                          <span>
                            Updated: {formatTimeAgo(analysis.updatedAt)}
                          </span>
                        </div>
                        {analysis.metadata && (
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs bg-neutral-800 px-2 py-1 rounded">
                              {analysis.metadata.rows?.toLocaleString()} rows
                            </span>
                            <span className="text-xs bg-neutral-800 px-2 py-1 rounded">
                              {analysis.metadata.columns} columns
                            </span>
                            {analysis.metadata.dataQualityScore && (
                              <span
                                className={`text-xs px-2 py-1 rounded ${
                                  analysis.metadata.dataQualityScore >= 80
                                    ? "bg-green-500/20 text-green-400"
                                    : analysis.metadata.dataQualityScore >= 60
                                      ? "bg-yellow-500/20 text-yellow-400"
                                      : "bg-red-500/20 text-red-400"
                                }`}
                              >
                                Quality: {analysis.metadata.dataQualityScore}%
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <CheckCircle
                        size={20}
                        className="text-green-500 ml-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between items-center p-6 border-t border-neutral-800">
            <div className="text-sm text-neutral-400">
              Click on any analysis to load it
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onAnalysisSaved && onAnalysisSaved()}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition text-sm"
                disabled={isLoadingAnalysis}
              >
                {isLoadingAnalysis ? "Loading..." : "Refresh"}
              </button>
              <button
                onClick={() =>
                  onShowSavedAnalysesChange && onShowSavedAnalysesChange(false)
                }
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Rest of your existing functions (getAvailableColumns, renderAdvancedStats, etc.) remain the same...
  const getAvailableColumns = useMemo(() => {
    return insights ? Object.keys(insights.columnStats || {}) : [];
  }, [insights]);

  const getColumnType = (col: string) => {
    return insights?.columnStats?.[col]?.type || "categorical";
  };

  const getTopNData = useMemo(() => {
    const col = selectedColumn;
    if (!insights?.topN?.[col]) return [];

    return insights.topN[col].map((item) => ({
      name: item.value,
      count: item.count,
      percentage: item.percent,
    }));
  }, [insights, selectedColumn]);

  const getDistributionData = useMemo(() => {
    const col = selectedColumn;
    if (!insights?.distribution?.[col]) return [];

    return (insights.distribution[col] as DistributionItem[]).map((item) => {
      if ("range" in item) {
        return {
          range: item.range,
          count: item.count,
          percentage: item.percent,
        };
      } else {
        return { range: item.label, count: item.count, percentage: item.value };
      }
    });
  }, [insights, selectedColumn]);

  const getBreakdownData = useMemo((): BreakdownItem[] => {
    const col = selectedColumn;
    if (!insights?.distribution?.[col]) return [];

    return (insights.distribution[col] as DistributionItem[])
      .slice(0, 20)
      .map((item, index) => ({
        name: "label" in item ? item.label : item.range,
        value: "value" in item ? item.value : item.percent || 0,
        count: item.count || 0,
        fill: COLORS[index % COLORS.length],
      }));
  }, [insights, selectedColumn]);

  const getTrendData = useMemo(() => {
    if (!insights?.trends) return [];

    return Object.entries(insights.trends)
      .map(([column, slope]) => ({
        column,
        slope: Math.abs(slope),
        direction: slope > 0 ? "up" : "down",
        strength:
          Math.abs(slope) > 0.1
            ? "strong"
            : Math.abs(slope) > 0.05
              ? "moderate"
              : "weak",
      }))
      .filter((trend) => trend.slope > 0.01);
  }, [insights]);

  const getOutlierData = useMemo(() => {
    const col = selectedColumn;
    if (!insights?.outliers?.details) return [];

    const columnOutliers = insights.outliers.details.filter(
      (o) => o.column === col
    );

    if (columnOutliers.length > 1000) {
      return columnOutliers
        .sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation))
        .slice(0, 1000);
    }

    return columnOutliers;
  }, [insights, selectedColumn]);

  const getDataWithOutliers = useMemo(() => {
    const col = selectedColumn;
    if (!data.length) return [];

    const sampleSize = Math.min(2000, data.length);
    const sampleStep = Math.ceil(data.length / sampleSize);

    const sampledData = data
      .filter((_, index) => index % sampleStep === 0)
      .map((row, index) => ({
        index: index * sampleStep,
        value: Number(row[col]),
        isOutlier: false,
      }))
      .filter((item) => !isNaN(item.value));

    const outliers = getOutlierData;
    const outlierIndices = new Set(outliers.map((o) => o.index));

    return sampledData.map((item) => ({
      ...item,
      isOutlier: outlierIndices.has(item.index),
    }));
  }, [data, selectedColumn, getOutlierData]);

  // All your existing render functions (renderAdvancedStats, renderCorrelationHeatmap, etc.) go here...
  // They remain exactly the same as in your original code...

  const renderAdvancedStats = () => {
    if (!insights?.summary[selectedColumn]?.advanced) return null;

    const stats = insights.summary[selectedColumn].advanced!;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Advanced Statistics - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              Statistical measures for deeper insights
            </p>
          </div>
          <Calculator size={16} className="text-neutral-400" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-neutral-800 rounded-lg">
            <div className="text-blue-400 text-sm font-semibold">Skewness</div>
            <div
              className={`text-lg font-bold ${
                Math.abs(stats.skewness) > 1
                  ? "text-orange-400"
                  : "text-green-400"
              }`}
            >
              {stats.skewness.toFixed(3)}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {Math.abs(stats.skewness) > 1 ? "Highly skewed" : "Near normal"}
            </div>
          </div>

          <div className="text-center p-3 bg-neutral-800 rounded-lg">
            <div className="text-blue-400 text-sm font-semibold">Kurtosis</div>
            <div
              className={`text-lg font-bold ${
                stats.kurtosis > 3 ? "text-orange-400" : "text-green-400"
              }`}
            >
              {stats.kurtosis.toFixed(3)}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {stats.kurtosis > 3 ? "Heavy tails" : "Normal tails"}
            </div>
          </div>

          <div className="text-center p-3 bg-neutral-800 rounded-lg">
            <div className="text-blue-400 text-sm font-semibold">CV</div>
            <div
              className={`text-lg font-bold ${
                stats.cv > 1 ? "text-orange-400" : "text-green-400"
              }`}
            >
              {stats.cv.toFixed(3)}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {stats.cv > 1 ? "High variance" : "Stable"}
            </div>
          </div>

          <div className="text-center p-3 bg-neutral-800 rounded-lg">
            <div className="text-blue-400 text-sm font-semibold">Mode</div>
            <div className="text-lg font-bold text-purple-400">
              {stats.mode.toFixed(2)}
            </div>
            <div className="text-xs text-neutral-400 mt-1">Most frequent</div>
          </div>
        </div>
      </div>
    );
  };

  const renderCorrelationHeatmap = () => {
    if (!insights?.pairwiseCorrelations?.length) return null;

    const topCorrelations = insights.pairwiseCorrelations.slice(0, 10);

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">Top Correlations</h3>
            <p className="text-xs text-neutral-500">
              Strongest relationships between numeric variables
            </p>
          </div>
          <Target size={16} className="text-neutral-400" />
        </div>

        <div className="space-y-3">
          {topCorrelations.map((corr, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-neutral-800 rounded-lg"
            >
              <div className="flex-1">
                <div className="text-sm font-medium text-neutral-300">
                  {corr.col1} ↔ {corr.col2}
                </div>
                <div className="text-xs text-neutral-500">
                  Correlation: {corr.correlation.toFixed(3)}
                </div>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  Math.abs(corr.correlation) > 0.7
                    ? "bg-green-500/20 text-green-400"
                    : Math.abs(corr.correlation) > 0.5
                      ? "bg-yellow-500/20 text-yellow-400"
                      : Math.abs(corr.correlation) > 0.3
                        ? "bg-blue-500/20 text-blue-400"
                        : "bg-neutral-500/20 text-neutral-400"
                }`}
              >
                {Math.abs(corr.correlation) > 0.7
                  ? "Strong"
                  : Math.abs(corr.correlation) > 0.5
                    ? "Moderate"
                    : Math.abs(corr.correlation) > 0.3
                      ? "Weak"
                      : "Very Weak"}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDataQualityDetails = () => {
    if (!insights?.dataQuality) return null;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">Data Quality Metrics</h3>
            <p className="text-xs text-neutral-500">
              Comprehensive assessment of dataset health
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                insights.dataQuality.score >= 80
                  ? "bg-green-500"
                  : insights.dataQuality.score >= 60
                    ? "bg-yellow-500"
                    : "bg-red-500"
              }`}
            />
            <span className="text-sm font-medium">
              {insights.dataQuality.score}/100
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-neutral-800 rounded-lg">
            <div className="text-sm text-neutral-400 mb-2">Completeness</div>
            <div className="text-2xl font-bold text-green-400">
              {(
                ((data.length -
                  Object.values(insights.missing).reduce(
                    (sum, m) => sum + m.missing,
                    0
                  )) /
                  data.length) *
                100
              ).toFixed(1)}
              %
            </div>
            <div className="text-xs text-neutral-500 mt-1">Valid records</div>
          </div>

          <div className="p-4 bg-neutral-800 rounded-lg">
            <div className="text-sm text-neutral-400 mb-2">Uniqueness</div>
            <div className="text-2xl font-bold text-blue-400">
              {
                Object.values(insights.columnStats).filter(
                  (s) => s.unique / s.count > 0.9
                ).length
              }
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              High-cardinality columns
            </div>
          </div>

          <div className="p-4 bg-neutral-800 rounded-lg">
            <div className="text-sm text-neutral-400 mb-2">Consistency</div>
            <div className="text-2xl font-bold text-purple-400">
              {
                Object.values(insights.columnStats).filter(
                  (s) => s.missing === 0
                ).length
              }
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              Complete columns
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBreakdownBarChart = () => {
    const breakdownData = getBreakdownData;
    if (breakdownData.length === 0) return null;

    const sortedData = [...breakdownData].sort((a, b) => b.value - a.value);

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Category Distribution - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              Horizontal bar chart (sorted by percentage)
            </p>
          </div>
          <ChartBar size={16} className="text-neutral-400" />
        </div>
        <ResponsiveContainer
          width="100%"
          height={Math.max(300, breakdownData.length * 30)}
        >
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={CHART_COLORS.grid}
              horizontal={false}
            />
            <XAxis
              type="number"
              stroke="#737373"
              fontSize={12}
              tickFormatter={(value) => `${value}%`}
              domain={[0, 100]}
            />
            <YAxis
              type="category"
              dataKey="name"
              stroke="#737373"
              fontSize={12}
              width={90}
              tick={{ fill: "#737373" }}
            />
            <Tooltip
              formatter={(value: number) => [
                `${value.toFixed(1)}%`,
                "Percentage",
              ]}
              contentStyle={{
                backgroundColor: CHART_COLORS.tooltip,
                border: "1px solid #404040",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar
              name="Percentage"
              dataKey="value"
              fill={CHART_COLORS.primary}
              radius={[0, 4, 4, 0]}
              isAnimationActive={true}
              animationDuration={1000}
            >
              {sortedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-green-400 font-semibold">
              {sortedData.length}
            </div>
            <div className="text-neutral-400">Categories</div>
          </div>
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-blue-400 font-semibold">
              {sortedData[0]?.value.toFixed(1)}%
            </div>
            <div className="text-neutral-400">Largest</div>
          </div>
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-purple-400 font-semibold">
              {sortedData[sortedData.length - 1]?.value.toFixed(1)}%
            </div>
            <div className="text-neutral-400">Smallest</div>
          </div>
        </div>
      </div>
    );
  };

  const renderBreakdownTable = () => {
    const breakdownData = getBreakdownData;
    if (breakdownData.length === 0) return null;

    const sortedData = [...breakdownData].sort((a, b) => b.value - a.value);
    const totalCount = sortedData.reduce((sum, item) => sum + item.count, 0);

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Detailed Breakdown - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              Complete category distribution with counts and percentages
            </p>
          </div>
          <Table size={16} className="text-neutral-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-800">
                <th className="text-left pb-3 text-neutral-400 font-semibold">
                  Category
                </th>
                <th className="text-right pb-3 text-neutral-400 font-semibold">
                  Count
                </th>
                <th className="text-right pb-3 text-neutral-400 font-semibold">
                  Percentage
                </th>
                <th className="text-left pb-3 text-neutral-400 font-semibold w-32">
                  Distribution
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-neutral-800/50 hover:bg-neutral-800/30 transition-colors"
                >
                  <td className="py-3 text-neutral-300">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded flex-shrink-0"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span
                        className="truncate max-w-[200px]"
                        title={item.name}
                      >
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 text-neutral-300 text-right font-mono">
                    {item.count.toLocaleString()}
                  </td>
                  <td className="py-3 text-neutral-300 text-right font-mono">
                    {item.value.toFixed(1)}%
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-neutral-800 rounded-full h-2 flex-1">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${item.value}%`,
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                      </div>
                      <span className="text-xs text-neutral-500 w-12 text-right">
                        {item.value.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-neutral-800/50">
                <td className="py-3 text-neutral-300 font-semibold">Total</td>
                <td className="py-3 text-neutral-300 text-right font-semibold font-mono">
                  {totalCount.toLocaleString()}
                </td>
                <td className="py-3 text-neutral-300 text-right font-semibold font-mono">
                  100.0%
                </td>
                <td className="py-3">
                  <div className="w-full bg-neutral-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-green-500"
                      style={{ width: "100%" }}
                    />
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-4 text-xs">
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-green-400 font-semibold">
              {sortedData.length}
            </div>
            <div className="text-neutral-400">Categories</div>
          </div>
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-blue-400 font-semibold">
              {sortedData[0]?.value.toFixed(1)}%
            </div>
            <div className="text-neutral-400">Largest</div>
          </div>
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-purple-400 font-semibold">
              {sortedData[sortedData.length - 1]?.value.toFixed(1)}%
            </div>
            <div className="text-neutral-400">Smallest</div>
          </div>
          <div className="text-center p-2 bg-neutral-800 rounded">
            <div className="text-orange-400 font-semibold">
              {(
                sortedData[0]?.value - sortedData[sortedData.length - 1]?.value
              ).toFixed(1)}
              %
            </div>
            <div className="text-neutral-400">Range</div>
          </div>
        </div>
      </div>
    );
  };

  const renderBreakdown = () => {
    const breakdownData = getBreakdownData;
    if (breakdownData.length === 0) return null;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Category Breakdown - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              {breakdownView === "chart"
                ? "Visual distribution across categories"
                : "Detailed table view with exact values"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-neutral-800 rounded-lg p-1">
              <button
                onClick={() => setBreakdownView("chart")}
                className={`flex items-center gap-2 px-3 py-1 rounded text-xs transition ${
                  breakdownView === "chart"
                    ? "bg-neutral-700 text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <ChartBar size={12} />
                Chart
              </button>
              <button
                onClick={() => setBreakdownView("table")}
                className={`flex items-center gap-2 px-3 py-1 rounded text-xs transition ${
                  breakdownView === "table"
                    ? "bg-neutral-700 text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Table size={12} />
                Table
              </button>
            </div>
          </div>
        </div>

        {breakdownView === "chart"
          ? renderBreakdownBarChart()
          : renderBreakdownTable()}
      </div>
    );
  };

  const renderDistributionChart = () => {
    const distributionData = getDistributionData;
    if (distributionData.length === 0) return null;

    const outlierData = getOutlierData;
    const hasOutliers = outlierData.length > 0;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Value Distribution - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              {getColumnType(selectedColumn) === "numeric"
                ? "Frequency distribution"
                : "Category breakdown"}
              {hasOutliers && (
                <span className="text-red-400 ml-2">
                  • {outlierData.length} outliers detected
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ChartBar size={16} className="text-neutral-400" />
            <select
              value={selectedColumn}
              onChange={(e) => setSelectedColumn(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded px-2 py-1 text-sm"
            >
              {getAvailableColumns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={distributionData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="range"
              stroke="#737373"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke="#737373" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span className="text-xs text-neutral-300">{value}</span>
              )}
            />
            <Bar
              name="Frequency Count"
              dataKey="count"
              fill={CHART_COLORS.primary}
              radius={[4, 4, 0, 0]}
              isAnimationActive={true}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>

        {hasOutliers && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <WarningCircle size={16} className="text-red-400" />
              <h4 className="text-sm font-semibold text-red-400">
                Outlier Analysis
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-neutral-400">Total outliers:</span>
                <span className="text-red-400 ml-2">{outlierData.length}</span>
              </div>
              <div>
                <span className="text-neutral-400">Extreme values:</span>
                <span className="text-red-400 ml-2">
                  {outlierData
                    .slice(0, 3)
                    .map((o) => o.value.toFixed(2))
                    .join(", ")}
                  {outlierData.length > 3 && "..."}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderOutlierScatterPlot = () => {
    const dataWithOutliers = getDataWithOutliers;
    if (dataWithOutliers.length === 0) return null;

    const normalData = dataWithOutliers.filter((d) => !d.isOutlier);
    const outlierData = dataWithOutliers.filter((d) => d.isOutlier);

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Outlier Detection - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              Scatter plot showing {dataWithOutliers.length} data points
              {data.length > dataWithOutliers.length &&
                ` (sampled from ${data.length} total)`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Funnel size={16} className="text-neutral-400" />
            <label className="flex items-center gap-1 text-xs text-neutral-400">
              <input
                type="checkbox"
                checked={showOutliers}
                onChange={(e) => setShowOutliers(e.target.checked)}
                className="rounded border-neutral-600"
              />
              Show outliers
            </label>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart
            data={dataWithOutliers}
            margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="index"
              name="Row Index"
              stroke="#737373"
              fontSize={12}
            />
            <YAxis
              dataKey="value"
              name="Value"
              stroke="#737373"
              fontSize={12}
            />
            <ZAxis range={[50, 50]} />
            <Tooltip content={<OutlierTooltip />} />
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span className="text-xs text-neutral-300">{value}</span>
              )}
            />
            <Scatter
              name="Normal Values"
              data={normalData}
              fill={CHART_COLORS.normal}
              fillOpacity={0.6}
              isAnimationActive={false}
            />
            {showOutliers && (
              <Scatter
                name="Outliers"
                data={outlierData}
                fill={CHART_COLORS.outlier}
                shape="diamond"
                isAnimationActive={false}
              />
            )}
          </ScatterChart>
        </ResponsiveContainer>

        {outlierData.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
            <div className="text-center p-2 bg-neutral-800 rounded">
              <div className="text-red-400 font-semibold">
                {getOutlierData.length}
              </div>
              <div className="text-neutral-400">Total Outliers</div>
            </div>
            <div className="text-center p-2 bg-neutral-800 rounded">
              <div className="text-red-400 font-semibold">
                {((getOutlierData.length / data.length) * 100).toFixed(1)}%
              </div>
              <div className="text-neutral-400">of Data</div>
            </div>
            <div className="text-center p-2 bg-neutral-800 rounded">
              <div className="text-red-400 font-semibold">
                {Math.max(...getOutlierData.map((o) => o.value)).toFixed(2)}
              </div>
              <div className="text-neutral-400">Max Outlier</div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTopNChart = () => {
    const topNData = getTopNData;
    if (topNData.length === 0) return null;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Top Categories - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              Most frequent values with percentages
            </p>
          </div>
          <ChartBar size={16} className="text-neutral-400" />
        </div>
        <div className="space-y-3">
          {topNData.map((item, i) => {
            const maxValue = Math.max(...topNData.map((d) => d.count));
            const percentage = (item.count / maxValue) * 100;
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div
                      className="w-3 h-3 rounded flex-shrink-0"
                      style={{ backgroundColor: COLORS[i % COLORS.length] }}
                    />
                    <span
                      className="text-sm font-medium truncate"
                      title={item.name}
                    >
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <span className="text-sm text-neutral-400">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="text-xs text-neutral-500 w-12 text-right">
                      ({item.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div className="h-2 bg-neutral-900 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: COLORS[i % COLORS.length],
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Category</span>
            <span>Count (Percentage)</span>
          </div>
        </div>
      </div>
    );
  };

  const renderTrendChart = () => {
    const trendData = getTrendData;
    if (trendData.length === 0) return null;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">Trend Strength</h3>
            <p className="text-xs text-neutral-500">
              Slope magnitude across numeric columns
            </p>
          </div>
          <ChartLine size={16} className="text-neutral-400" />
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="column"
              stroke="#737373"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke="#737373" fontSize={12} />
            <Tooltip
              formatter={(value: number) => [value.toFixed(3), "Slope"]}
              contentStyle={{
                backgroundColor: CHART_COLORS.tooltip,
                border: "1px solid #404040",
                borderRadius: "8px",
              }}
            />
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span className="text-xs text-neutral-300">{value}</span>
              )}
            />
            <Bar
              name="Trend Strength"
              dataKey="slope"
              fill={CHART_COLORS.primary}
              radius={[4, 4, 0, 0]}
              isAnimationActive={true}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderOutlierTable = () => {
    const outliers = insights?.outliers?.details || [];
    const columnOutliers = outliers.filter((o) => o.column === selectedColumn);

    if (columnOutliers.length === 0) return null;

    return (
      <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold mb-1">
              Detailed Outlier Analysis - {selectedColumn}
            </h3>
            <p className="text-xs text-neutral-500">
              Specific outlier values and their positions in the dataset
            </p>
          </div>
          <WarningCircle size={20} className="text-red-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-800">
                <th className="text-left pb-2 text-neutral-400">Row #</th>
                <th className="text-left pb-2 text-neutral-400">Value</th>
                <th className="text-left pb-2 text-neutral-400">Deviation</th>
                <th className="text-left pb-2 text-neutral-400">Impact</th>
              </tr>
            </thead>
            <tbody>
              {columnOutliers.slice(0, 10).map((outlier, index) => {
                const impactPercentage =
                  (columnOutliers.length / data.length) * 100;
                const impactLevel =
                  impactPercentage > 10
                    ? "high"
                    : impactPercentage > 5
                      ? "medium"
                      : "low";

                return (
                  <tr
                    key={index}
                    className="border-b border-neutral-800/50 hover:bg-neutral-800/30"
                  >
                    <td className="py-2 text-neutral-400">
                      #{outlier.index + 1}
                    </td>
                    <td className="py-2 text-red-400 font-mono">
                      {outlier.value.toFixed(4)}
                    </td>
                    <td className="py-2 text-neutral-400">
                      {outlier.deviation.toFixed(2)}
                    </td>
                    <td className="py-2">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          impactLevel === "high"
                            ? "bg-red-500/20 text-red-400"
                            : impactLevel === "medium"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-blue-500/20 text-blue-400"
                        }`}
                      >
                        {impactLevel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {columnOutliers.length > 10 && (
          <div className="mt-4 text-center text-sm text-neutral-500">
            Showing 10 of {columnOutliers.length} outliers
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="flex h-screen">
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {/* Upload Box - Show when no file is uploaded and no analysis is loaded */}
          {!file && !loadedAnalysis && (
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">
                Advanced Data Analysis Dashboard
              </h1>
              <p className="text-neutral-400 mb-6">
                Upload your data file to generate comprehensive AI-powered
                insights and visualizations
              </p>

              <div className="border-2 border-dashed border-neutral-800 rounded-lg p-12 text-center hover:border-neutral-700 transition bg-neutral-950">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center mb-4">
                    <Upload size={32} className="text-neutral-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    Upload your data file
                  </h3>
                  <p className="text-sm text-neutral-400 mb-4">
                    Supports CSV, XLSX, XLS files up to 100MB
                  </p>
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-6 py-2 bg-neutral-50 text-black hover:bg-white rounded-lg transition text-sm font-medium"
                    >
                      Choose File
                    </button>
                    <span className="text-sm text-neutral-500">
                      or drag and drop
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* File Info Section - Show when there's a file OR a loaded analysis */}
          {(file || loadedAnalysis) && (
            <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950 mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-neutral-400" />
                  <div>
                    <h3 className="font-semibold">
                      {loadedAnalysis ? loadedAnalysis.name : file?.name}
                    </h3>
                    <p className="text-xs text-neutral-500">
                      {file
                        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB • `
                        : ""}
                      {loadedAnalysis
                        ? `${loadedAnalysis.data?.metadata.rows.toLocaleString()} rows • ${loadedAnalysis.data?.metadata.columns} columns`
                        : `${data.length.toLocaleString()} rows • ${data[0] ? Object.keys(data[0]).length : 0} columns`}
                      {loadedAnalysis && " • Loaded Analysis"}
                    </p>
                  </div>
                </div>

              </div>
              <div className="flex items-center gap-2 mb-2">
                {isProcessing ? (
                  <>
                    <Clock size={16} className="text-blue-500 animate-spin" />
                    <span className="text-sm text-blue-500 font-medium">
                      Processing... ({progress}%)
                    </span>
                  </>
                ) : progress === 100 || loadedAnalysis ? (
                  <>
                    <CheckCircle size={16} className="text-green-500" />
                    <span className="text-sm text-green-500 font-medium">
                      {loadedAnalysis ? "Analysis Loaded" : "Analysis Complete"}
                    </span>
                  </>
                ) : null}
              </div>
              <div className="h-1 bg-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {error && (
            <div className="border border-red-500/50 bg-red-500/10 rounded-lg p-4 mb-8">
              <div className="flex items-center gap-2">
                <WarningCircle size={20} className="text-red-500" />
                <span className="text-red-400">{error}</span>
              </div>
            </div>
          )}

          {file && (
            <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950 mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-neutral-400" />
                  <div>
                    <h3 className="font-semibold">{file.name}</h3>
                    <p className="text-xs text-neutral-500">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB •{" "}
                      {data.length.toLocaleString()} rows •{" "}
                      {data[0] ? Object.keys(data[0]).length : 0} columns
                    </p>
                  </div>
                </div>
                <button
                  onClick={clearFile}
                  className="p-2 hover:bg-neutral-900 rounded-lg transition"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex items-center gap-2 mb-2">
                {isProcessing ? (
                  <>
                    <Clock size={16} className="text-blue-500 animate-spin" />
                    <span className="text-sm text-blue-500 font-medium">
                      Processing... ({progress}%)
                    </span>
                  </>
                ) : progress === 100 ? (
                  <>
                    <CheckCircle size={16} className="text-green-500" />
                    <span className="text-sm text-green-500 font-medium">
                      Analysis Complete
                    </span>
                  </>
                ) : null}
              </div>
              <div className="h-1 bg-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {aiSummary && (
            <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Sparkle size={20} />
                <h2 className="text-xl font-bold">AI-Generated Summary</h2>
              </div>
              <p className="text-neutral-300 leading-relaxed">{aiSummary}</p>
              {insights && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-neutral-800 mt-4">
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Total Rows</p>
                    <p className="text-2xl font-bold text-green-500">
                      {loadedAnalysis
                        ? loadedAnalysis.data?.metadata.rows.toLocaleString()
                        : data.length.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Columns</p>
                    <p className="text-2xl font-bold">
                      {loadedAnalysis
                        ? loadedAnalysis.data?.metadata.columns
                        : data.length > 0
                          ? Object.keys(data[0]).length
                          : 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">
                      Data Quality
                    </p>
                    <p
                      className="text-2xl font-bold"
                      style={{
                        color:
                          (loadedAnalysis
                            ? loadedAnalysis.data?.metadata.dataQualityScore
                            : insights.dataQuality.score) >= 80
                            ? "#10b981"
                            : (loadedAnalysis
                                  ? loadedAnalysis.data?.metadata
                                      .dataQualityScore
                                  : insights.dataQuality.score) >= 60
                              ? "#f59e0b"
                              : "#ef4444",
                      }}
                    >
                      {loadedAnalysis
                        ? loadedAnalysis.data?.metadata.dataQualityScore
                        : insights.dataQuality.score.toFixed(0)}
                      /100
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Insights</p>
                    <p className="text-2xl font-bold">
                      {insights.highlights.length}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {insights && (
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4">Key Insights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border border-neutral-800 rounded-lg p-5 bg-neutral-950">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CheckCircle size={20} className="text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">Data Quality</h4>
                      <p className="text-sm text-neutral-400 leading-relaxed">
                        Score: {insights.dataQuality.score.toFixed(0)}/100
                        {insights.dataQuality.issues.length > 0 && (
                          <span className="block mt-1 text-xs text-orange-400">
                            {insights.dataQuality.issues.length} issue(s) found
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border border-neutral-800 rounded-lg p-5 bg-neutral-950">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <ChartBar size={20} className="text-green-500" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">Columns Analyzed</h4>
                      <p className="text-sm text-neutral-400 leading-relaxed">
                        {Object.keys(insights.columnStats).length} total columns
                        <span className="block text-xs text-neutral-500 mt-1">
                          {
                            Object.values(insights.columnStats).filter(
                              (s) => s.type === "numeric"
                            ).length
                          }{" "}
                          numeric,{" "}
                          {
                            Object.values(insights.columnStats).filter(
                              (s) => s.type === "categorical"
                            ).length
                          }{" "}
                          categorical
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {insights.outliers && insights.outliers.details.length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-5 bg-neutral-950">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <WarningCircle size={20} className="text-red-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">
                          Outliers Detected
                        </h4>
                        <p className="text-sm text-neutral-400 leading-relaxed">
                          {insights.outliers.details.length} total outliers
                          <span className="block text-xs text-red-400 mt-1">
                            Across{" "}
                            {Object.keys(insights.outliers.summary).length}{" "}
                            columns
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {Object.keys(insights.missing).length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-5 bg-neutral-950">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <WarningCircle size={20} className="text-yellow-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Missing Data</h4>
                        <p className="text-sm text-neutral-400 leading-relaxed">
                          {Object.keys(insights.missing).length} column(s)
                          affected
                          <span className="block text-xs text-yellow-400 mt-1">
                            Review data completeness
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {getTrendData.length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-5 bg-neutral-950">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <TrendUp size={20} className="text-purple-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Trend Patterns</h4>
                        <p className="text-sm text-neutral-400 leading-relaxed">
                          {getTrendData.length} column(s) show trends
                          <span className="block text-xs text-purple-400 mt-1">
                            {
                              getTrendData.filter(
                                (t) => t.strength === "strong"
                              ).length
                            }{" "}
                            strong trends
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {insights.correlation &&
                  Object.keys(insights.correlation).length > 0 && (
                    <div className="border border-neutral-800 rounded-lg p-5 bg-neutral-950">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Target size={20} className="text-indigo-500" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">Correlations</h4>
                          <p className="text-sm text-neutral-400 leading-relaxed">
                            Relationships between numeric columns
                            <span className="block text-xs text-indigo-400 mt-1">
                              Analyze variable relationships
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}

          {insights && selectedColumn && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Enhanced Analysis</h2>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedColumn}
                    onChange={(e) => setSelectedColumn(e.target.value)}
                    className="bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-sm"
                  >
                    {getAvailableColumns.map((col) => (
                      <option key={col} value={col}>
                        {col} ({insights.columnStats[col].type})
                      </option>
                    ))}
                  </select>

                  {/* Save/Load Buttons */}
                  <button
                    onClick={handleSaveAnalysis}
                    disabled={isSaving || !insights}
                    className="flex items-center gap-2 px-4 py-2 border border-neutral-800 hover:border-neutral-700 rounded-lg transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FloppyDisk size={16} />
                    {isSaving ? "Saving..." : "Save Analysis"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {renderDistributionChart()}
                {renderTopNChart()}
                {renderBreakdown()}
                {renderOutlierScatterPlot()}
                {renderAdvancedStats()}
                {renderCorrelationHeatmap()}
                {renderTrendChart()}
                {renderDataQualityDetails()}
              </div>

              {renderOutlierTable()}
            </div>
          )}

          {insights && insights.dataQuality.issues.length > 0 && (
            <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950 mb-8">
              <div className="flex items-center gap=2 mb-6">
                <WarningCircle size={20} className="text-yellow-500" />
                <h2 className="text-xl font-bold">Data Quality Assessment</h2>
              </div>
              <div className="space-y-3">
                {insights.dataQuality.issues.map((issue, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-neutral-900 rounded-lg"
                  >
                    <WarningCircle
                      size={16}
                      className="text-yellow-500 flex-shrink-0"
                    />
                    <span className="text-sm text-neutral-300">{issue}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights && (
            <div className="border border-neutral-800 rounded-lg p-6 bg-neutral-950">
              <div className="flex items-center gap-2 mb-6">
                <Lightbulb size={20} className="text-yellow-500" />
                <h2 className="text-xl font-bold">AI Recommendations</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {insights.dataQuality.score < 80 && (
                  <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-yellow-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <WarningCircle size={16} className="text-yellow-500" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1 text-sm">
                          Improve Data Quality
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          Address missing values and anomalies to improve data
                          reliability for analysis.
                        </p>
                        <span className="inline-block mt-2 text-xs text-yellow-500 font-medium">
                          High Priority
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {insights.outliers && insights.outliers.details.length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-red-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <WarningCircle size={16} className="text-red-500" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1 text-sm">
                          Investigate Outliers
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          Review {insights.outliers.details.length} outliers
                          across {Object.keys(insights.outliers.summary).length}{" "}
                          columns for data integrity.
                        </p>
                        <span className="inline-block mt-2 text-xs text-red-500 font-medium">
                          Important
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {getTrendData.length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <TrendUp size={16} className="text-blue-500" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1 text-sm">
                          Monitor Trends
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          {getTrendData.length} columns show significant trends.
                          Consider time-series analysis.
                        </p>
                        <span className="inline-block mt-2 text-xs text-blue-500 font-medium">
                          Medium Impact
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {Object.keys(insights.correlation).length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Target size={16} className="text-green-500" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1 text-sm">
                          Analyze Relationships
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          Explore correlations between variables to uncover
                          hidden patterns.
                        </p>
                        <span className="inline-block mt-2 text-xs text-green-500 font-medium">
                          High Value
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {insights.anomalies.filter((a) => a.severity === "high")
                  .length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-red-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <WarningCircle size={16} className="text-red-500" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1 text-sm">
                          Address Critical Anomalies
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          {
                            insights.anomalies.filter(
                              (a) => a.severity === "high"
                            ).length
                          }{" "}
                          columns have critical outliers.
                        </p>
                        <span className="inline-block mt-2 text-xs text-red-500 font-medium">
                          Urgent
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {Object.keys(insights.missing).length > 0 && (
                  <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Lightbulb size={16} className="text-orange-500" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1 text-sm">
                          Handle Missing Data
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          Consider imputation strategies for{" "}
                          {Object.keys(insights.missing).length} columns with
                          missing values.
                        </p>
                        <span className="inline-block mt-2 text-xs text-orange-500 font-medium">
                          Recommended
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Saved Analyses Modal */}
      <SavedAnalysesModal />
    </div>
  );
}
