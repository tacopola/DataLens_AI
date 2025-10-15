"use client";
import { useState } from "react";
import { BarChart3, Menu, X } from "lucide-react";
import Link from "next/link";

export default function Nav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="border-b border-neutral-800 relative z-20 bg-[#0A0A0A]/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-lg sm:text-xl font-semibold">DataLens Ai</span>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="lg:hidden p-2 text-neutral-400 hover:text-white transition"
        >
          {isMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>

        {/* Desktop navigation */}
        <div className="hidden lg:flex items-center gap-8">
          <a
            href="#"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Features
          </a>
          <a
            href="#"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Pricing
          </a>
          <a
            href="#"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Docs
          </a>
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition"
          >
            Login
          </Link>
          <button className="px-4 py-2 text-sm bg-neutral-50 text-black hover:bg-white transition rounded">
            Get Started
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      <div
        className={`lg:hidden absolute top-full left-0 right-0 bg-[#0A0A0A] border-b border-neutral-800 transition-all duration-300 ${
          isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
          <a
            href="#"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Features
          </a>
          <a
            href="#"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Pricing
          </a>
          <a
            href="#"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Docs
          </a>
          <Link
            href="/login"
            className="text-sm text-neutral-400 hover:text-white transition"
          >
            Login
          </Link>
          <button className="w-full px-4 py-2 text-sm bg-neutral-50 text-black hover:bg-white transition rounded">
            Get Started
          </button>
        </div>
      </div>
    </nav>
  );
}
