"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, CheckCircle2, Clock } from "lucide-react";
import { CatalystIcon } from "@/components/icons";

const PREVIEW_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const PREVIEW_ROWS = [
  {
    time: "09:30",
    slots: [
      { code: "CSE11001", title: "Data Structures", meta: "Dr. Jeet Banerjee · Room 101", active: true },
      { code: "MTH151", title: "Discrete Mathematics", meta: "Prof. Kavita Sharma · Room 104", active: false },
      { code: "CSE11001", title: "Data Structures", meta: "Dr. Jeet Banerjee · Room 101", active: true },
      null,
      { code: "PHY11201", title: "Applied Physics", meta: "Shiplu Das · Room 102", active: false },
    ],
  },
  {
    time: "10:30",
    slots: [
      { code: "MTH151", title: "Discrete Mathematics", meta: "Prof. Kavita Sharma · Room 104", active: false },
      { code: "CSE-PL1", title: "Programming Lab", meta: "Dr. Priya Iyer · Lab A2", active: true },
      null,
      { code: "CSE11001", title: "Data Structures", meta: "Dr. Jeet Banerjee · Room 101", active: true },
      { code: "MTH151", title: "Discrete Mathematics", meta: "Prof. Kavita Sharma · Room 104", active: false },
    ],
  },
  {
    time: "11:30",
    slots: [
      null,
      { code: "CSE-PL1", title: "Programming Lab", meta: "Dr. Priya Iyer · Lab A2", active: true },
      { code: "PHY11201", title: "Applied Physics", meta: "Shiplu Das · Room 102", active: false },
      { code: "ECE11001", title: "Digital Logic", meta: "Prof. Amit Malhotra · Room 106", active: false },
      { code: "CSE-NL1", title: "Network Lab", meta: "Dr. Jeet Banerjee · Lab A3", active: true },
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Quiet Header */}
      <header className="border-b border-border bg-background">
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-6 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
            <CatalystIcon className="h-5 w-5 text-primary" />
            <span className="font-headline text-lg font-medium tracking-tight text-foreground">
              Catalyst
            </span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/dev"
              className="inline-flex items-center min-h-[44px] px-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
            >
              Meet the team
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center min-h-[44px] px-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors duration-150"
            >
              Open portal
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero + Product Preview */}
      <main className="flex-1 flex flex-col justify-between px-6 sm:px-8 pt-16 sm:pt-24 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-6xl mx-auto w-full"
        >
          <div className="max-w-2xl text-left">
            <h1 className="font-headline text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.03em] leading-[1.06] text-foreground">
              Conflict-free NEP 2020 timetables
            </h1>
            <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
              Schedule departments, faculty availability, labs, and classrooms across semesters without slot clashes
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/login"
                className="inline-flex items-center justify-center min-h-[44px] h-11 px-6 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors duration-150"
              >
                Open timetable portal
              </Link>
              <Link
                href="/dev"
                className="inline-flex items-center min-h-[44px] px-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                View development team
              </Link>
            </div>
          </div>

          {/* Coded Product Moment: Live-style NEP 2020 Weekly Schedule Window */}
          <div className="mt-12 sm:mt-16 rounded-t-2xl border border-b-0 border-border bg-card overflow-hidden">
            {/* Window Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Calendar className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                <span>B.Tech CSE · Semester 3 · Section A</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  0 conflicts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                  24 hrs/wk
                </span>
              </div>
            </div>

            {/* Schedule Grid */}
            <div className="grid grid-cols-[68px_repeat(3,minmax(0,1fr))] lg:grid-cols-[76px_repeat(5,minmax(0,1fr))] divide-x divide-border">
              {/* Header */}
              <div className="p-3 text-xs font-medium text-muted-foreground bg-muted/20 border-b border-border">
                Time
              </div>
              {PREVIEW_DAYS.map((day, idx) => (
                <div
                  key={day}
                  className={`p-3 text-xs font-medium text-foreground bg-muted/20 border-b border-border ${
                    idx >= 3 ? "hidden lg:block" : ""
                  }`}
                >
                  {day}
                </div>
              ))}

              {/* Class Rows */}
              {PREVIEW_ROWS.map((row) => (
                <div key={row.time} className="contents">
                  <div className="p-3 text-xs font-mono tabular-nums text-muted-foreground border-b border-border flex items-start justify-end">
                    {row.time}
                  </div>
                  {row.slots.map((slot, dayIdx) => (
                    <div
                      key={`${row.time}-${dayIdx}`}
                      className={`p-2 border-b border-border min-h-24 ${
                        dayIdx >= 3 ? "hidden lg:block" : ""
                      }`}
                    >
                      {slot && (
                        <div
                          className={`h-full rounded-md border border-border bg-background p-2.5 border-l-[3px] ${
                            slot.active ? "border-l-primary" : "border-l-muted-foreground/40"
                          }`}
                        >
                          <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                            {slot.code}
                          </div>
                          <div className="mt-1 text-xs sm:text-sm font-medium text-foreground leading-snug">
                            {slot.title}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground truncate">
                            {slot.meta}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
