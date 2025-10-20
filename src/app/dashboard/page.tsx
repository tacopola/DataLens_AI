import DashboardNavigation from "@/components/DashboardNavigation";
import AnalysisPanel from "@/components/AnalysisPanel";
import {
  Upload,
  FileText,
  Download,
  Sparkles,
  CheckCircle,
} from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <DashboardNavigation />
      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <aside className="hidden xl:block w-64 border-r border-neutral-800 p-6 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">
                Quick Actions
              </p>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-3 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg hover:border-neutral-700 transition">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm">Upload New File</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-neutral-900 rounded-lg transition">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm">AI Analysis</span>
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">
                Recent Analyses
              </p>
              <div className="space-y-2">
                {[
                  {
                    name: "Sales_Q4.csv",
                    time: "2 min ago",
                    status: "complete",
                  },
                  {
                    name: "Users_2024.xlsx",
                    time: "1 hour ago",
                    status: "complete",
                  },
                  {
                    name: "Revenue.csv",
                    time: "3 hours ago",
                    status: "complete",
                  },
                ].map((file, i) => (
                  <button
                    key={i}
                    className="w-full flex items-start gap-3 px-3 py-2 hover:bg-neutral-900 rounded-lg transition text-left"
                  >
                    <FileText className="w-4 h-4 text-neutral-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-neutral-300 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-neutral-500">{file.time}</p>
                    </div>
                    {file.status === "complete" && (
                      <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0 mt-0.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">
                Export Options
              </p>
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between px-3 py-2 hover:bg-neutral-900 rounded-lg transition">
                  <span className="text-sm">PDF Report</span>
                  <Download className="w-4 h-4" />
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2 hover:bg-neutral-900 rounded-lg transition">
                  <span className="text-sm">Excel Export</span>
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {/* Header with Upload */}
          <AnalysisPanel />
        </main>
      </div>
    </div>
  );
}
