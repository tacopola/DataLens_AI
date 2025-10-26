"use client";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import DashboardNavigation from "@/app/dashboard/DashboardNavigation";
import AnalysisPanel from "@/app/dashboard/AnalysisPanel";
import {
  Upload,
  FileText,
  CheckCircle,
  FolderOpen,
  Download,
} from "lucide-react";
import { DataRow, DataInsights } from "@/utils/dataExtractor";

interface SavedAnalysis {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  data?: DataRow[];
  insights?: DataInsights;
  aiSummary?: string;
  metadata?: {
    fileName?: string;
    rows?: number;
    columns?: number;
    dataQualityScore?: number;
  };
}

export default function DashboardPage() {
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSavedAnalyses, setShowSavedAnalyses] = useState(false);
  const [loadedAnalysis, setLoadedAnalysis] = useState<SavedAnalysis | null>(
    null
  );

  useEffect(() => {
    fetchSavedAnalyses();
  }, []);

  const fetchSavedAnalyses = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/analysis/list");

      if (response.ok) {
        const result = await response.json();
        setSavedAnalyses(result.analyses || []);
      } else {
        toast.error("Failed to load saved analyses");
      }
    } catch (error) {
      console.error("Failed to fetch saved analyses:", error);
      toast.error("Failed to load saved analyses");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickUpload = () => {
    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  };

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

  const handleLoadAnalysis = async (analysisId: string) => {
    try {
      const response = await fetch(`/api/analysis/${analysisId}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to load analysis");
      }

      // Set the loaded analysis data
      setLoadedAnalysis(result.analysis);

      toast.success(`Analysis "${result.analysis.name}" loaded successfully!`);

      // Close the modal
      setShowSavedAnalyses(false);
    } catch (error) {
      console.error("Failed to load analysis:", error);
      toast.error("Failed to load analysis. Please try again.");
    }
  };

  // Add this function to clear loaded analysis when new file is uploaded
  const handleAnalysisSaved = () => {
    setLoadedAnalysis(null); // Clear any loaded analysis when new analysis is saved
    fetchSavedAnalyses();
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <DashboardNavigation />
      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <aside className="hidden xl:block w-64 border-r border-neutral-800 p-6 overflow-y-auto">
          <div className="space-y-6">
            {/* Quick Actions */}
            <div>
              <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">
                Quick Actions
              </p>
              <div className="space-y-2">
                <button
                  onClick={handleQuickUpload}
                  className="w-full flex items-center gap-3 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg hover:border-neutral-700 transition"
                >
                  <Upload className="w-4 h-4" />
                  <span className="text-sm">Upload New File</span>
                </button>
                <button
                  onClick={() => setShowSavedAnalyses(true)}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-neutral-900 rounded-lg transition"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span className="text-sm">Load Saved Analysis</span>
                </button>
              </div>
            </div>

            {/* Recent Analyses */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-neutral-500 uppercase tracking-wider">
                  Recent Analyses
                </p>
                <button
                  onClick={fetchSavedAnalyses}
                  className="text-xs text-neutral-400 hover:text-white transition"
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Refresh"}
                </button>
              </div>

              <div className="space-y-2">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-full flex items-start gap-3 px-3 py-2 rounded-lg animate-pulse"
                    >
                      <div className="w-4 h-4 bg-neutral-700 rounded flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="h-4 bg-neutral-700 rounded mb-1 w-3/4" />
                        <div className="h-3 bg-neutral-800 rounded w-1/2" />
                      </div>
                    </div>
                  ))
                ) : savedAnalyses.length === 0 ? (
                  <div className="text-center py-4 text-neutral-500">
                    <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">No saved analyses yet</p>
                  </div>
                ) : (
                  savedAnalyses.slice(0, 5).map((analysis) => (
                    <button
                      key={analysis.id}
                      onClick={() => handleLoadAnalysis(analysis.id)}
                      className="w-full flex items-start gap-3 px-3 py-2 hover:bg-neutral-900 rounded-lg transition text-left group"
                    >
                      <FileText className="w-4 h-4 text-neutral-500 flex-shrink-0 mt-0.5 group-hover:text-blue-400 transition" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-neutral-300 truncate group-hover:text-white transition">
                          {analysis.name}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {formatTimeAgo(analysis.updatedAt)}
                        </p>
                        {analysis.metadata && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-neutral-600">
                              {analysis.metadata.rows?.toLocaleString()} rows
                            </span>
                            <span className="text-xs text-neutral-600">•</span>
                            <span className="text-xs text-neutral-600">
                              {analysis.metadata.columns} cols
                            </span>
                          </div>
                        )}
                      </div>
                      <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0 mt-0.5" />
                    </button>
                  ))
                )}
              </div>

              {savedAnalyses.length > 5 && (
                <button
                  onClick={() => setShowSavedAnalyses(true)}
                  className="w-full mt-3 text-xs text-neutral-400 hover:text-white transition text-center"
                >
                  View all {savedAnalyses.length} analyses
                </button>
              )}
            </div>

            {/* Export Options */}
            <div>
              <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">
                Export Options
              </p>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-neutral-900 rounded-lg transition">
                  <Download className="w-4 h-4" />
                  <span className="text-sm">Export as PDF</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-neutral-900 rounded-lg transition">
                  <Download className="w-4 h-4" />
                  <span className="text-sm">Export as CSV</span>
                </button>
              </div>
            </div>

            {/* Stats Summary */}
            {savedAnalyses.length > 0 && (
              <div className="pt-4 border-t border-neutral-800">
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">
                  Summary
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-neutral-400">
                    <span>Total Analyses</span>
                    <span className="text-white">{savedAnalyses.length}</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Last Updated</span>
                    <span className="text-white">
                      {savedAnalyses.length > 0
                        ? formatTimeAgo(savedAnalyses[0].updatedAt)
                        : "Never"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <AnalysisPanel
            onAnalysisSaved={handleAnalysisSaved}
            showSavedAnalyses={showSavedAnalyses}
            onShowSavedAnalysesChange={setShowSavedAnalyses}
            savedAnalyses={savedAnalyses}
            onLoadAnalysis={handleLoadAnalysis}
            loadedAnalysis={loadedAnalysis}
          />
        </main>
      </div>

      {/* Saved Analyses Modal */}
      {showSavedAnalyses && (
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
                onClick={() => setShowSavedAnalyses(false)}
                className="p-2 hover:bg-neutral-800 rounded-lg transition"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {savedAnalyses.length === 0 ? (
                <div className="text-center py-8 text-neutral-400">
                  <FolderOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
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
                            <FileText className="w-4 h-4 text-neutral-400 group-hover:text-blue-400 transition" />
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
                              {new Date(
                                analysis.createdAt
                              ).toLocaleDateString()}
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
                  onClick={fetchSavedAnalyses}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition text-sm"
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Refresh"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
