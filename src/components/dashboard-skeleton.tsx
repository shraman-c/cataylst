"use client";

import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function TimetableSkeleton() {
  return (
    <div className="space-y-4 animate-in fade-in-0 duration-200" aria-busy="true" aria-label="Loading timetable">
      {/* Toolbar / Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx}>
            <CardContent className="p-4 space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-7 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Timetable Grid */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-5 w-24" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-2">
            <Skeleton className="h-10 w-full" />
            {Array.from({ length: 5 }).map((_, dayIdx) => (
              <Skeleton key={dayIdx} className="h-10 w-full" />
            ))}
            {Array.from({ length: 6 }).map((_, rowIdx) => (
              <React.Fragment key={rowIdx}>
                <Skeleton className="h-16 w-full" />
                {Array.from({ length: 5 }).map((__, colIdx) => (
                  <Skeleton key={colIdx} className="h-16 w-full rounded-lg" />
                ))}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function TablePageSkeleton({ columns = 6, rows = 7 }: { columns?: number; rows?: number }) {
  return (
    <div className="space-y-4 animate-in fade-in-0 duration-200" aria-busy="true" aria-label="Loading data table">
      {/* Header / Action Bar */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-4 w-64" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-9 w-32" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Skeleton className="h-9 flex-1 max-w-sm" />
            <Skeleton className="h-9 w-36" />
          </div>

          {/* Table Header */}
          <div className="rounded-lg border overflow-hidden">
            <div
              className="grid gap-3 bg-muted/40 p-3 border-b"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((_, idx) => (
                <Skeleton key={idx} className="h-4 w-4/5" />
              ))}
            </div>

            {/* Table Rows */}
            <div className="divide-y">
              {Array.from({ length: rows }).map((_, rowIdx) => (
                <div
                  key={rowIdx}
                  className="grid gap-3 p-3 items-center"
                  style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: columns }).map((__, colIdx) => (
                    <Skeleton
                      key={colIdx}
                      className={colIdx === columns - 1 ? "h-8 w-20 ml-auto" : "h-4 w-5/6"}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PasswordsSkeleton() {
  return (
    <div className="space-y-4 animate-in fade-in-0 duration-200" aria-busy="true" aria-label="Loading user management">
      <Card>
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-80" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-9 w-28" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="rounded-lg border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-44" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function TabContentSkeleton({ tab }: { tab: string }) {
  switch (tab) {
    case "timetable":
      return <TimetableSkeleton />;
    case "passwords":
      return <PasswordsSkeleton />;
    case "requests":
      return <TablePageSkeleton columns={5} rows={5} />;
    default:
      return <TablePageSkeleton columns={6} rows={7} />;
  }
}

export function DashboardShellSkeleton({ tab = "timetable" }: { tab?: string }) {
  return (
    <div className="flex flex-col w-full min-h-screen bg-background">
      {/* Header Skeleton */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
        <div className="flex h-12 sm:h-14 items-center px-3 sm:px-4 lg:px-6 gap-3">
          <Skeleton className="h-9 w-9 rounded-md" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-7 rounded-md" />
            <Skeleton className="h-5 w-20" />
          </div>
          <div className="flex flex-col gap-1 flex-1 ml-2 sm:ml-4">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-64 hidden md:block" />
          </div>
          <Skeleton className="h-8 w-8 rounded-full ml-auto" />
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="flex-1 p-2 sm:p-3 md:p-4 lg:p-6 xl:p-8">
        <TabContentSkeleton tab={tab} />
      </main>
    </div>
  );
}

export function AuthPageSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center space-y-3">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
