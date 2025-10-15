import {
  Upload,
  FileText,
  Download,
  MoreVertical,
  Sparkles,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Lightbulb,
  Target,
  Clock,
  FileSpreadsheet,
  X,
} from "lucide-react";
import DashboardNavigation from "@/components/DashboardNav";


export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Top Navigation */}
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Analysis Dashboard</h1>
            <p className="text-neutral-400 mb-6">
              Upload your data file to generate AI-powered insights and
              visualizations
            </p>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-neutral-800 rounded-lg p-12 text-center hover:border-neutral-700 transition bg-[#0A0A0A]">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Upload your data file
                </h3>
                <p className="text-sm text-neutral-400 mb-4">
                  Supports CSV, XLSX, XLS files up to 100MB
                </p>
                <div className="flex items-center gap-3">
                  <button className="px-6 py-2 bg-neutral-50 text-black hover:bg-white rounded-lg transition text-sm font-medium">
                    Choose File
                  </button>
                  <span className="text-sm text-neutral-500">
                    or drag and drop
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Current Analysis Status */}
          <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A] mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-neutral-400" />
                <div>
                  <h3 className="font-semibold">Sales_Q4_2024.csv</h3>
                  <p className="text-xs text-neutral-500">
                    Uploaded 2 minutes ago • 2.4 MB • 15,847 rows
                  </p>
                </div>
              </div>
              <button className="p-2 hover:bg-neutral-900 rounded-lg transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-500 font-medium">
                Analysis Complete
              </span>
            </div>
            <div className="h-1 bg-neutral-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{ width: "100%" }}
              ></div>
            </div>
          </div>

          {/* AI Summary Card */}
          <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A] mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5" />
              <h2 className="text-xl font-bold">AI-Generated Summary</h2>
            </div>
            <div className="space-y-4">
              <p className="text-neutral-300 leading-relaxed">
                Your dataset contains sales data from Q4 2024 with 15,847
                transactions across 4 regions. The analysis reveals a strong
                upward trend with peak performance in November. Total revenue
                reached $2.4M, representing a 23% increase compared to Q3 2024.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-neutral-800">
                <div>
                  <p className="text-xs text-neutral-500 mb-1">
                    Dataset Quality
                  </p>
                  <p className="text-2xl font-bold text-green-500">98%</p>
                  <p className="text-xs text-neutral-400">
                    Excellent data quality
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-1">
                    Processing Time
                  </p>
                  <p className="text-2xl font-bold">2.3s</p>
                  <p className="text-xs text-neutral-400">Fast analysis</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-1">
                    Insights Found
                  </p>
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-xs text-neutral-400">
                    Key findings detected
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Key Insights */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Key Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-neutral-800 rounded-lg p-5 bg-[#0A0A0A]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Revenue Growth</h4>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                      Overall revenue increased by 23% compared to Q3. November
                      showed the highest performance with $847K in sales.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border border-neutral-800 rounded-lg p-5 bg-[#0A0A0A]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Target className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">
                      Top Performing Region
                    </h4>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                      West region leads with 38% of total sales. Customer
                      retention rate improved by 15% in this region.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border border-neutral-800 rounded-lg p-5 bg-[#0A0A0A]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Attention Required</h4>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                      South region shows a 12% decline in sales. Product
                      category B experiencing slower movement compared to
                      others.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border border-neutral-800 rounded-lg p-5 bg-[#0A0A0A]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-purple-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Seasonal Pattern</h4>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                      Sales peak during weekends with 34% higher conversion
                      rate. Black Friday generated $156K in a single day.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Visualizations */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Visualizations</h2>
              <button className="flex items-center gap-2 px-4 py-2 border border-neutral-800 hover:border-neutral-700 rounded-lg transition text-sm">
                <Download className="w-4 h-4" />
                Export All
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue by Month Chart */}
              <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-semibold mb-1">Revenue by Month</h3>
                    <p className="text-xs text-neutral-500">
                      Q4 2024 Performance
                    </p>
                  </div>
                  <button className="p-2 hover:bg-neutral-900 rounded-lg transition">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-64 flex items-end justify-between gap-3">
                  {[
                    { month: "Oct", value: 68, amount: "$645K" },
                    { month: "Nov", value: 95, amount: "$847K" },
                    { month: "Dec", value: 82, amount: "$728K" },
                  ].map((item, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center">
                      <div className="relative w-full group">
                        <div
                          className="w-full bg-neutral-800 rounded-t hover:bg-neutral-700 transition-all cursor-pointer"
                          style={{ height: `${item.value * 2.5}px` }}
                        ></div>
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-800 px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.amount}
                        </div>
                      </div>
                      <span className="text-sm text-neutral-400 mt-3 font-medium">
                        {item.month}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sales by Region */}
              <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-semibold mb-1">Sales by Region</h3>
                    <p className="text-xs text-neutral-500">
                      Distribution across regions
                    </p>
                  </div>
                  <button className="p-2 hover:bg-neutral-900 rounded-lg transition">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  {[
                    {
                      region: "West",
                      percentage: 38,
                      value: "$912K",
                      color: "bg-neutral-500",
                    },
                    {
                      region: "East",
                      percentage: 28,
                      value: "$672K",
                      color: "bg-neutral-600",
                    },
                    {
                      region: "North",
                      percentage: 21,
                      value: "$504K",
                      color: "bg-neutral-700",
                    },
                    {
                      region: "South",
                      percentage: 13,
                      value: "$312K",
                      color: "bg-neutral-800",
                    },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">
                          {item.region}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-neutral-400">
                            {item.value}
                          </span>
                          <span className="text-sm font-medium">
                            {item.percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2 bg-neutral-900 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full`}
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Products */}
              <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-semibold mb-1">Top Products</h3>
                    <p className="text-xs text-neutral-500">
                      Best selling items
                    </p>
                  </div>
                  <button className="p-2 hover:bg-neutral-900 rounded-lg transition">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {[
                    {
                      name: "Product A",
                      sales: 3420,
                      revenue: "$342K",
                      trend: "+18%",
                    },
                    {
                      name: "Product B",
                      sales: 2890,
                      revenue: "$289K",
                      trend: "+12%",
                    },
                    {
                      name: "Product C",
                      sales: 2150,
                      revenue: "$215K",
                      trend: "+8%",
                    },
                    {
                      name: "Product D",
                      sales: 1840,
                      revenue: "$184K",
                      trend: "+5%",
                    },
                    {
                      name: "Product E",
                      sales: 1650,
                      revenue: "$165K",
                      trend: "+15%",
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 border border-neutral-800 rounded-lg hover:bg-neutral-900 transition"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-neutral-500">
                          #{i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-neutral-500">
                            {item.sales} units sold
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{item.revenue}</p>
                        <p className="text-xs text-green-500">{item.trend}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Segments */}
              <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-semibold mb-1">Customer Segments</h3>
                    <p className="text-xs text-neutral-500">
                      By purchase behavior
                    </p>
                  </div>
                  <button className="p-2 hover:bg-neutral-900 rounded-lg transition">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-center mb-6">
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 100 100" className="transform -rotate-90">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#262626"
                        strokeWidth="20"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#525252"
                        strokeWidth="20"
                        strokeDasharray="88 251"
                        strokeDashoffset="0"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#737373"
                        strokeWidth="20"
                        strokeDasharray="63 251"
                        strokeDashoffset="-88"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#a3a3a3"
                        strokeWidth="20"
                        strokeDasharray="50 251"
                        strokeDashoffset="-151"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                      <p className="text-2xl font-bold">8.2K</p>
                      <p className="text-xs text-neutral-500">Total</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "Premium",
                      value: "35%",
                      count: "2.9K",
                      color: "bg-neutral-500",
                    },
                    {
                      label: "Regular",
                      value: "25%",
                      count: "2.1K",
                      color: "bg-neutral-600",
                    },
                    {
                      label: "Occasional",
                      value: "22%",
                      count: "1.8K",
                      color: "bg-neutral-700",
                    },
                    {
                      label: "New",
                      value: "18%",
                      count: "1.5K",
                      color: "bg-neutral-400",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-3 h-3 ${item.color} rounded`}></div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-neutral-500">
                          {item.value} ({item.count})
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A]">
            <div className="flex items-center gap-2 mb-6">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <h2 className="text-xl font-bold">AI Recommendations</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1 text-sm">
                      Expand West Region
                    </h4>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      West region shows strong growth. Consider increasing
                      inventory and marketing budget by 20%.
                    </p>
                    <span className="inline-block mt-2 text-xs text-green-500 font-medium">
                      High Impact
                    </span>
                  </div>
                </div>
              </div>

              <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-yellow-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <AlertCircle className="w-4 h-4 text-yellow-500" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1 text-sm">
                      Review South Strategy
                    </h4>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      South region declining. Analyze customer feedback and
                      adjust pricing or product mix.
                    </p>
                    <span className="inline-block mt-2 text-xs text-yellow-500 font-medium">
                      Medium Impact
                    </span>
                  </div>
                </div>
              </div>

              <div className="border border-neutral-800 rounded-lg p-4 bg-neutral-900">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Target className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1 text-sm">
                      Weekend Promotions
                    </h4>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      Weekends show 34% higher sales. Launch targeted weekend
                      campaigns to maximize revenue.
                    </p>
                    <span className="inline-block mt-2 text-xs text-blue-500 font-medium">
                      High Impact
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
