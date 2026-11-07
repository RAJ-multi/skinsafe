"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FlaskConical,
  BookOpen,
  Layers,
  Atom,
  Menu,
  X,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { HealthStatus } from "@/lib/types";
import { UserMenu } from "@/components/UserMenu";

interface NavbarProps {
  healthStatus: HealthStatus | null;
  onOpenMethodology: () => void;
  activeTab: "single" | "compare";
  onTabChange: (tab: "single" | "compare") => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  healthStatus,
  onOpenMethodology,
  activeTab,
  onTabChange,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerButtonRef = useRef<HTMLButtonElement>(null);

  // Close menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close menu on outside click (ignoring the hamburger toggle button itself)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node) &&
        hamburgerButtonRef.current &&
        !hamburgerButtonRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    if (isMobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobileMenuOpen]);

  const handleTabSelect = (tab: "single" | "compare") => {
    onTabChange(tab);
    setIsMobileMenuOpen(false);
  };

  const handleMethodologyClick = () => {
    onOpenMethodology();
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="border-b border-emerald-100/80 bg-white/95 backdrop-blur sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand identity */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm shadow-emerald-500/20 shrink-0">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-slate-800">
                  Skin<span className="text-emerald-600">Safe</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  v1.0 Chemistry
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden xl:block">
                Computational Cosmetic Ingredient & Skin Permeability Platform
              </p>
            </div>
          </div>

          {/* Center: Workspace Mode Tabs (Desktop XL+ only: keeps plenty of space) */}
          <div className="hidden xl:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 shrink-0">
            <button
              onClick={() => onTabChange("single")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "single"
                  ? "bg-white text-emerald-800 shadow-xs border border-slate-200/60"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Atom className="h-3.5 w-3.5 text-emerald-600" />
              <span>Single Molecule</span>
            </button>
            <button
              onClick={() => onTabChange("compare")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "compare"
                  ? "bg-white text-emerald-800 shadow-xs border border-slate-200/60"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-emerald-600" />
              <span>Comparison Lab</span>
            </button>
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-2.5 shrink-0">
            {/* Backend Status indicator */}
            <div className="hidden sm:flex items-center space-x-2 text-xs border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 rounded-lg text-slate-600 shrink-0">
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  healthStatus?.engine_ready
                    ? "bg-emerald-500 animate-pulse"
                    : healthStatus?.status === "offline"
                    ? "bg-rose-500"
                    : "bg-amber-400 animate-pulse"
                }`}
              />
              <span className="font-medium text-[11px] lg:text-xs">
                {healthStatus?.engine_ready
                  ? `RDKit Ready (${healthStatus.rdkit_version || "online"})`
                  : healthStatus?.status === "offline"
                  ? "Backend Offline"
                  : "Connecting..."}
              </span>
            </div>

            {/* Scientific Methodology Button (Desktop XL+ only) */}
            <button
              onClick={onOpenMethodology}
              className="hidden xl:flex items-center space-x-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/60 px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
              <span>Scientific Methodology</span>
            </button>

            {/* User auth menu (hidden on small mobile where hamburger holds it) */}
            <div className="hidden sm:block shrink-0">
              <UserMenu />
            </div>

            {/* Hamburger Menu Toggle Button (< XL screens) */}
            <button
              ref={hamburgerButtonRef}
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMobileMenuOpen}
              className={`xl:hidden flex items-center justify-center h-10 w-10 rounded-xl transition-all cursor-pointer border ${
                isMobileMenuOpen
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-200"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80 hover:border-slate-300 shadow-2xs"
              }`}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-emerald-700" />
              ) : (
                <Menu className="h-5 w-5 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Hamburger Dropdown Drawer (< XL screens) */}
        {isMobileMenuOpen && (
          <div
            ref={mobileMenuRef}
            className="xl:hidden border-t border-slate-200/80 bg-white/98 backdrop-blur-md shadow-2xl animate-fadeIn text-slate-800 border-b border-emerald-100"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
              {/* 1. Mode Switcher Section */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Workspace Mode
                  </p>
                  <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                    Active: {activeTab === "single" ? "Single Molecule" : "Comparison Lab"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleTabSelect("single")}
                    className={`flex items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeTab === "single"
                        ? "bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-200 shadow-xs"
                        : "bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300"
                    }`}
                  >
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mr-3 mt-0.5 ${
                        activeTab === "single"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      <Atom className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Single Molecule Analysis
                        </span>
                        {activeTab === "single" && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug mt-1">
                        RDKit descriptors, Potts–Guy skin permeability prediction, and drug-likeness.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabSelect("compare")}
                    className={`flex items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeTab === "compare"
                        ? "bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-200 shadow-xs"
                        : "bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300"
                    }`}
                  >
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mr-3 mt-0.5 ${
                        activeTab === "compare"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      <Layers className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Ingredient Comparison Lab
                        </span>
                        {activeTab === "compare" && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug mt-1">
                        Multi-compound side-by-side comparative laboratory for cosmetic actives.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. Tools & Documentation Section */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  Scientific Resources
                </p>
                <button
                  type="button"
                  onClick={handleMethodologyClick}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/90 border border-emerald-200/80 text-emerald-950 text-xs font-semibold transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-slate-900">
                        Scientific Methodology
                      </p>
                      <p className="text-[11px] text-emerald-800 font-normal">
                        Potts–Guy QSPR equation (1992), Lipinski Rule of 5, Ghose filter & citations
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-emerald-600 group-hover:translate-x-1 transition-transform shrink-0" />
                </button>
              </div>

              {/* 3. Engine Status Detail Card */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span
                    className={`h-3 w-3 rounded-full shrink-0 ${
                      healthStatus?.engine_ready
                        ? "bg-emerald-500 animate-pulse"
                        : healthStatus?.status === "offline"
                        ? "bg-rose-500"
                        : "bg-amber-400 animate-pulse"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      RDKit Engine:{" "}
                      <span className="text-emerald-700 font-bold">
                        {healthStatus?.engine_ready
                          ? `Ready (${healthStatus.rdkit_version || "2026.09.2"})`
                          : healthStatus?.status === "offline"
                          ? "Offline"
                          : "Connecting..."}
                      </span>
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Deterministic molecular graph topological calculations active
                    </p>
                  </div>
                </div>
                <div className="hidden sm:flex items-center space-x-1 text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-1 rounded-md font-semibold">
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  <span>WASM Engine</span>
                </div>
              </div>

              {/* 4. Mobile User Authentication (< sm screens) */}
              <div className="sm:hidden pt-3 border-t border-slate-200/70 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">Account:</span>
                <UserMenu />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Dim backdrop when mobile menu is open */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="xl:hidden fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-30 animate-fadeIn"
          aria-hidden="true"
        />
      )}
    </>
  );
};
