import { BarChart3, ArrowRight, Sparkles, Brain, Gauge, Shield, Code } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white relative overflow-hidden">
      {/* Geometric Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px'
        }}></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 border border-zinc-800 rounded-full opacity-20"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] border border-zinc-800 rotate-45 opacity-20"></div>
        <div className="absolute top-1/3 right-1/3 w-64 h-64 border border-zinc-800 rounded-full opacity-10"></div>
      </div>

      {/* Navigation */}
      <nav className="border-b border-neutral-800 relative z-10 bg-[#0A0A0A]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            <span className="text-xl font-semibold">DataLens Ai</span>
          </div>
          <div className="flex items-center gap-8">
            <a href="#" className="text-sm text-neutral-400 hover:text-white transition">Features</a>
            <a href="#" className="text-sm text-neutral-400 hover:text-white transition">Pricing</a>
            <a href="#" className="text-sm text-neutral-400 hover:text-white transition">Docs</a>
            <Link href="/login" className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition">
              Login
            </Link>
            <button className="px-4 py-2 text-sm bg-neutral-50 text-black hover:bg-white transition rounded">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-32 pb-24 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-neutral-800 rounded-full text-sm text-neutral-400 mb-8">
            <Sparkles className="w-3 h-3" />
            <span>AI-Powered Analytics</span>
          </div>
          <h1 className="text-7xl font-bold tracking-tight mb-6 leading-tight">
            Turn Raw Data Into
            <span className="block mt-2">Strategic Decisions</span>
          </h1>
          <p className="text-xl text-neutral-400 mb-12 leading-relaxed max-w-2xl mx-auto">
            Upload your files and let our intelligent engine extract insights, 
            generate visualizations, and deliver actionable intelligence in seconds.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button className="px-8 py-4 bg-neutral-50 text-black hover:bg-white transition rounded font-medium flex items-center gap-2 text-lg">
              Start Free Trial
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="px-8 py-4 border border-neutral-800 hover:border-neutral-600 transition rounded font-medium text-lg">
              Watch Demo
            </button>
          </div>
          <p className="text-sm text-neutral-600 mt-6">No credit card required • 14-day free trial</p>
        </div>

        {/* Dashboard Preview */}
        <div className="mt-24 relative max-w-5xl mx-auto">
          <div className="border border-neutral-800 rounded-lg bg-neutral-950/50 backdrop-blur overflow-hidden">
            <div className="border-b border-neutral-800 px-4 py-3 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="border border-neutral-800 rounded p-4 bg-[#0A0A0A]/40">
                  <p className="text-xs text-neutral-500 mb-1">Files Processed</p>
                  <p className="text-2xl font-bold">1,247</p>
                  <p className="text-xs text-neutral-400 mt-1">This month</p>
                </div>
                <div className="border border-neutral-800 rounded p-4 bg-[#0A0A0A]/40">
                  <p className="text-xs text-neutral-500 mb-1">Insights Generated</p>
                  <p className="text-2xl font-bold">3,892</p>
                  <p className="text-xs text-neutral-400 mt-1">Auto-detected patterns</p>
                </div>
                <div className="border border-neutral-800 rounded p-4 bg-[#0A0A0A]/40">
                  <p className="text-xs text-neutral-500 mb-1">Charts Created</p>
                  <p className="text-2xl font-bold">5,634</p>
                  <p className="text-xs text-neutral-400 mt-1">Visualization library</p>
                </div>
              </div>
              <div className="border border-neutral-800 rounded-lg p-6 bg-[#0A0A0A]/40">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium">Data Processing Activity</p>
                  <p className="text-xs text-neutral-500">Last 7 days</p>
                </div>
                <div className="h-32 flex items-end justify-between gap-2">
                  {[40, 65, 45, 80, 55, 90, 75].map((height, i) => (
                    <div key={i} className="flex-1 bg-neutral-800 rounded-t" style={{ height: `${height}%` }}></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-t border-neutral-800 py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold mb-2">50M+</p>
              <p className="text-neutral-500">Files Analyzed</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">99.9%</p>
              <p className="text-neutral-500">Uptime SLA</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">2.4s</p>
              <p className="text-neutral-500">Avg Processing</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">50K+</p>
              <p className="text-neutral-500">Active Users</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-neutral-800 py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-4">Built for Modern Teams</h2>
            <p className="text-neutral-400 text-xl">Everything you need, nothing you don&apos;t</p>
          </div>

          <div className="space-y-32">
            {/* Feature 1 */}
            <div className="grid grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center justify-center w-12 h-12 border border-neutral-800 rounded-lg mb-6">
                  <Brain className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-bold mb-4">AI-Powered Insights</h3>
                <p className="text-neutral-400 text-lg leading-relaxed mb-6">
                  Our machine learning algorithms automatically detect patterns, anomalies, 
                  and trends in your data. Get intelligent recommendations without manual analysis.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Automatic pattern recognition
                  </li>
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Predictive analytics
                  </li>
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Natural language summaries
                  </li>
                </ul>
              </div>
              <div className="border border-neutral-800 rounded-lg p-8 bg-neutral-950/50 backdrop-blur">
                <div className="space-y-4">
                  <div className="border border-neutral-800 rounded p-4 bg-[#0A0A0A]/60">
                    <p className="text-xs text-neutral-500 mb-2">Insight #1</p>
                    <p className="text-sm">Sales peak during weekends with 34% higher conversion</p>
                  </div>
                  <div className="border border-neutral-800 rounded p-4 bg-[#0A0A0A]/60">
                    <p className="text-xs text-neutral-500 mb-2">Insight #2</p>
                    <p className="text-sm">Customer retention improved 18% after product update</p>
                  </div>
                  <div className="border border-neutral-800 rounded p-4 bg-[#0A0A0A]/60">
                    <p className="text-xs text-neutral-500 mb-2">Insight #3</p>
                    <p className="text-sm">Mobile traffic grew 45% compared to last quarter</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="grid grid-cols-2 gap-16 items-center">
              <div className="border border-neutral-800 rounded-lg p-8 bg-neutral-950/50 backdrop-blur">
                <div className="space-y-3">
                  {['Revenue by Region', 'User Demographics', 'Conversion Funnel', 'Product Performance'].map((chart, i) => (
                    <div key={i} className="flex items-center justify-between border border-neutral-800 rounded p-4 bg-[#0A0A0A]/60">
                      <span className="text-sm">{chart}</span>
                      <div className="flex gap-1">
                        {[60, 80, 40, 90].map((h, j) => (
                          <div key={j} className="w-1 bg-neutral-700 rounded-full" style={{ height: `${h}%` }}></div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="inline-flex items-center justify-center w-12 h-12 border border-neutral-800 rounded-lg mb-6">
                  <Gauge className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-bold mb-4">Lightning Fast Processing</h3>
                <p className="text-neutral-400 text-lg leading-relaxed mb-6">
                  Process millions of rows in seconds. Our optimized engine handles large datasets 
                  with ease, delivering results faster than traditional tools.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Real-time data processing
                  </li>
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Handle files up to 500MB
                  </li>
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Instant visualization generation
                  </li>
                </ul>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="grid grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center justify-center w-12 h-12 border border-neutral-800 rounded-lg mb-6">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-bold mb-4">Enterprise-Grade Security</h3>
                <p className="text-neutral-400 text-lg leading-relaxed mb-6">
                  Your data is encrypted end-to-end and never stored on our servers. 
                  We&apos;re SOC 2 Type II certified and GDPR compliant.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    AES-256 encryption
                  </li>
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    Zero data retention
                  </li>
                  <li className="flex items-center gap-3 text-neutral-300">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    SSO & role-based access
                  </li>
                </ul>
              </div>
              <div className="border border-neutral-800 rounded-lg p-8 bg-neutral-950/50 backdrop-blur">
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-neutral-800">
                    <span className="text-sm text-neutral-400">Data Encryption</span>
                    <span className="text-sm font-medium text-white">Active</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-neutral-800">
                    <span className="text-sm text-neutral-400">2FA Authentication</span>
                    <span className="text-sm font-medium text-white">Enabled</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-neutral-800">
                    <span className="text-sm text-neutral-400">Audit Logs</span>
                    <span className="text-sm font-medium text-white">Enabled</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-sm text-neutral-400">Compliance</span>
                    <span className="text-sm font-medium text-white">SOC 2, GDPR</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="border-t border-zinc-800 py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 border border-zinc-800 rounded-lg mb-6 mx-auto">
            <Code className="w-6 h-6" />
          </div>
          <h2 className="text-4xl font-bold mb-4">Integrate With Your Stack</h2>
          <p className="text-zinc-400 text-lg mb-12 max-w-2xl mx-auto">
            Connect with your favorite tools via our REST API or use our pre-built integrations
          </p>
          <div className="grid grid-cols-6 gap-8 max-w-4xl mx-auto">
            {['Slack', 'Notion', 'Google', 'Zapier', 'Stripe', 'Salesforce'].map((tool) => (
              <div key={tool} className="border border-zinc-800 rounded-lg p-6 hover:border-zinc-600 transition bg-zinc-950/50 backdrop-blur">
                <p className="text-sm font-medium">{tool}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-zinc-800 py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Trusted by Data Teams</h2>
            <p className="text-zinc-400 text-lg">See what our customers are saying</p>
          </div>
          <div className="grid grid-cols-3 gap-8">
            {[
              { quote: "Cut our reporting time from hours to minutes. The AI insights are incredibly accurate.", author: "Sarah Chen", role: "Head of Analytics" },
              { quote: "Finally, a tool that makes data analysis accessible to non-technical team members.", author: "Michael Rodriguez", role: "Product Manager" },
              { quote: "The visualizations are beautiful and the processing speed is unmatched.", author: "Emily Watson", role: "Data Scientist" }
            ].map((testimonial, i) => (
              <div key={i} className="border border-zinc-800 rounded-lg p-8 bg-zinc-950/50 backdrop-blur">
                <p className="text-zinc-300 mb-6 leading-relaxed">&quot;{testimonial.quote}&quot;</p>
                <div className="border-t border-zinc-800 pt-4">
                  <p className="font-medium text-sm">{testimonial.author}</p>
                  <p className="text-xs text-zinc-500 mt-1">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-zinc-800 py-32 relative z-10">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold mb-6">Start Making Data-Driven Decisions Today</h2>
          <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of teams who&apos;ve transformed their data workflow. 
            Get started in minutes with our intuitive platform.
          </p>
          <div className="flex items-center justify-center gap-4 mb-8">
            <button className="px-10 py-5 bg-white text-black hover:bg-zinc-200 transition rounded font-medium text-lg flex items-center gap-2">
              Start Your Free Trial
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="px-10 py-5 border border-zinc-800 hover:border-zinc-600 transition rounded font-medium text-lg">
              Schedule a Demo
            </button>
          </div>
          <p className="text-sm text-zinc-600">
            Free 14-day trial • No credit card required • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-5 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5" />
                <span className="font-semibold">DataInsight</span>
              </div>
              <p className="text-sm text-zinc-500 leading-relaxed">
                Transform your data into actionable insights with AI-powered analytics.
              </p>
            </div>
            <div>
              <p className="font-medium mb-4 text-sm">Product</p>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-white transition">Features</a></li>
                <li><a href="#" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
                <li><a href="#" className="hover:text-white transition">Roadmap</a></li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-4 text-sm">Company</p>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-4 text-sm">Resources</p>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition">Guides</a></li>
                <li><a href="#" className="hover:text-white transition">Support</a></li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-4 text-sm">Legal</p>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
                <li><a href="#" className="hover:text-white transition">Compliance</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-zinc-800 pt-8 flex items-center justify-between">
            <p className="text-sm text-zinc-600">© 2025 DataInsight. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm text-zinc-600">
              <a href="#" className="hover:text-white transition">Twitter</a>
              <a href="#" className="hover:text-white transition">GitHub</a>
              <a href="#" className="hover:text-white transition">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}