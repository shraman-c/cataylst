"use client";

import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

const TIMETABLE_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIMETABLE_ROWS = ["09:30", "10:30", "11:30", "12:30", "13:30", "14:30", "15:30", "16:30", "17:30"];

type TableEntityType =
  | "students"
  | "teachers"
  | "courses"
  | "rooms"
  | "programs"
  | "sections"
  | "departments"
  | "labs";

interface TableSkeletonConfig {
  headers: string[];
  headerButtons: number;
  hasCourseFilters?: boolean;
  actionButtonsPerRow: number;
  rows: number;
}

const TABLE_SKELETON_CONFIG: Record<TableEntityType, TableSkeletonConfig> = {
  students: {
    headers: ["id", "student id", "name", "department", "program id", "current semester", "section id", "electives", "credits", "actions"],
    headerButtons: 2,
    actionButtonsPerRow: 1,
    rows: 5,
  },
  teachers: {
    headers: ["id", "teacher id", "name", "department", "departmental role", "subjects", "designation", "availability", "actions"],
    headerButtons: 3,
    actionButtonsPerRow: 2,
    rows: 6,
  },
  courses: {
    headers: ["id", "name", "department", "credits", "classes per week", "is lab", "semester", "is nep", "nep course type", "actions"],
    headerButtons: 3,
    hasCourseFilters: true,
    actionButtonsPerRow: 1,
    rows: 5,
  },
  rooms: {
    headers: ["id", "name", "capacity", "is lab", "actions"],
    headerButtons: 3,
    actionButtonsPerRow: 1,
    rows: 6,
  },
  programs: {
    headers: ["id", "name", "code", "total semesters", "is nep", "description", "actions"],
    headerButtons: 3,
    actionButtonsPerRow: 1,
    rows: 5,
  },
  sections: {
    headers: ["id", "name", "program id", "semester", "capacity", "current enrollment", "room preference", "is active", "actions"],
    headerButtons: 3,
    actionButtonsPerRow: 1,
    rows: 5,
  },
  departments: {
    headers: ["code", "name", "description", "is active", "actions"],
    headerButtons: 3,
    actionButtonsPerRow: 1,
    rows: 6,
  },
  labs: {
    headers: ["id", "name", "lab code", "department code", "capacity", "lab incharge", "location", "is active", "actions"],
    headerButtons: 3,
    actionButtonsPerRow: 1,
    rows: 6,
  },
};

export function TimetableSkeleton() {
  return (
    <div className="overflow-x-auto" aria-busy="true" aria-label="Loading timetable">
      {/* Exact match: right-aligned Export Excel & Export PDF buttons */}
      <div className="flex justify-end mb-2 space-x-2">
        <Skeleton className="h-11 sm:h-9 w-32 rounded-md" />
        <Skeleton className="h-11 sm:h-9 w-28 rounded-md" />
      </div>

      {/* Exact match: grid-cols-[auto_repeat(5,minmax(140px,1fr))] */}
      <div className="w-full max-w-full grid grid-cols-[auto_repeat(5,minmax(140px,1fr))] auto-rows-min gap-px bg-border rounded-lg border overflow-auto">
        <div className="p-2 sm:p-3 bg-card">
          <Skeleton className="h-4 w-10" />
        </div>
        {TIMETABLE_DAYS.map((day) => (
          <div key={day} className="p-2 sm:p-3 bg-card flex justify-center">
            <Skeleton className="h-4 w-16" />
          </div>
        ))}

        {TIMETABLE_ROWS.map((time, rowIdx) => (
          <React.Fragment key={time}>
            <div className="p-2 sm:p-3 bg-card flex justify-end">
              <Skeleton className="h-4 w-11" />
            </div>
            {TIMETABLE_DAYS.map((day, colIdx) => {
              if (time === "13:30") {
                return (
                  <div
                    key={`${day}-${time}`}
                    className="p-2 sm:p-3 bg-muted/50 flex items-center justify-center min-h-[4.5rem] sm:min-h-[8rem]"
                  >
                    <Skeleton className="h-4 w-20" />
                  </div>
                );
              }
              const hasSlot = (rowIdx + colIdx) % 2 === 0;
              return (
                <div
                  key={`${day}-${time}`}
                  className="p-1 sm:p-2 bg-card flex flex-col gap-1 min-h-[4.5rem] sm:min-h-[8rem] items-start"
                >
                  {hasSlot && (
                    <div className="w-full rounded-md border border-border/60 p-2 space-y-1.5 bg-muted/20">
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export function ChangeRequestsSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading change requests">
      <CardHeader>
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <div className="min-w-[640px]">
            {/* 5 Columns: Teacher, Requested Change For, Details, Status, Actions */}
            <div className="grid grid-cols-5 gap-4 border-b px-4 py-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16 ml-auto" />
            </div>
            <div className="divide-y">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-4 px-4 py-4 items-center">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <div className="flex gap-2 justify-end">
                    <Skeleton className="h-11 sm:h-9 w-24 rounded-md" />
                    <Skeleton className="h-11 sm:h-9 w-20 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DataTableSkeleton({ type }: { type: TableEntityType }) {
  const config = TABLE_SKELETON_CONFIG[type];
  const colCount = config.headers.length;

  return (
    <Card aria-busy="true" aria-label={`Loading ${type}`}>
      {/* Exact match: CardHeader with Title+Description left, action buttons right */}
      <CardHeader className="flex flex-col gap-2 items-start sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-2 sm:items-center">
          {Array.from({ length: config.headerButtons }).map((_, idx) => (
            <Skeleton key={idx} className="h-11 sm:h-10 w-36 rounded-md" />
          ))}
        </div>
      </CardHeader>

      {/* Exact match: Course-only filter bar */}
      {config.hasCourseFilters && (
        <div className="px-6 pb-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-[120px] rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-10 w-[100px] rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-10 w-[100px] rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-20" />
              <div className="flex gap-1">
                <Skeleton className="h-11 sm:h-9 w-12 rounded-md" />
                <Skeleton className="h-11 sm:h-9 w-14 rounded-md" />
                <Skeleton className="h-11 sm:h-9 w-20 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-11 sm:h-9 w-24 rounded-md" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
      )}

      {/* Exact match: Table with entity-specific column count */}
      <CardContent>
        <div className="w-full overflow-x-auto">
          <div className="min-w-[680px]">
            <div
              className="grid gap-3 border-b px-4 py-3"
              style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
            >
              {config.headers.map((header) => (
                <Skeleton key={header} className="h-4 w-4/5" />
              ))}
            </div>
            <div className="divide-y">
              {Array.from({ length: config.rows }).map((_, rowIdx) => (
                <div
                  key={rowIdx}
                  className="grid gap-3 px-4 py-3.5 items-center"
                  style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                >
                  {config.headers.map((header, colIdx) => {
                    if (header === "actions") {
                      return (
                        <div key={header} className="flex items-center gap-2">
                          {Array.from({ length: config.actionButtonsPerRow }).map((__, btnIdx) => (
                            <Skeleton key={btnIdx} className="h-11 sm:h-9 w-9 rounded-md" />
                          ))}
                        </div>
                      );
                    }
                    if (header === "is active" || header === "is lab" || header === "is nep") {
                      return <Skeleton key={header} className="h-6 w-11 rounded-full" />;
                    }
                    return (
                      <Skeleton
                        key={`${header}-${colIdx}`}
                        className={colIdx === 0 ? "h-4 w-14" : "h-4 w-4/5"}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PasswordsSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading user management">
      <CardHeader>
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Skeleton className="h-10 flex-1 rounded-md" />
          <Skeleton className="h-10 w-40 rounded-md" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-12 w-full rounded-md" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function TabContentSkeleton({ tab }: { tab: string }) {
  switch (tab) {
    case "timetable":
      return <TimetableSkeleton />;
    case "requests":
      return <ChangeRequestsSkeleton />;
    case "passwords":
      return <PasswordsSkeleton />;
    case "students":
    case "teachers":
    case "courses":
    case "rooms":
    case "programs":
    case "sections":
    case "departments":
    case "labs":
      return <DataTableSkeleton type={tab} />;
    default:
      return <TimetableSkeleton />;
  }
}

export function DashboardShellSkeleton({ tab = "timetable" }: { tab?: string }) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Persistent Desktop Sidebar Skeleton */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-sidebar">
        <div className="h-14 px-4 border-b border-border flex items-center gap-2.5">
          <Skeleton className="h-5 w-5 rounded-md" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <div className="p-4 border-b border-border space-y-3">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="space-y-1 flex-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="h-9 w-full rounded-md" />
        </div>
        <div className="flex-1 px-3 py-4 space-y-6">
          {[2, 5, 3].map((count, groupIdx) => (
            <div key={groupIdx} className="space-y-1">
              <Skeleton className="h-3.5 w-20 mx-2 mb-2" />
              {Array.from({ length: count }).map((_, rowIdx) => (
                <Skeleton key={rowIdx} className="h-9 w-full rounded-lg" />
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-border px-4 py-3 space-y-3">
          <Skeleton className="h-3.5 w-28" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
          <div className="flex h-14 items-center px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 w-full">
              <Skeleton className="lg:hidden h-11 w-11 rounded-md" />
              <div className="flex lg:hidden items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-md" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="flex flex-col gap-1 min-w-0 flex-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-64 hidden md:block" />
              </div>
              <Skeleton className="h-8 w-8 rounded-full ml-auto" />
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto space-y-4 p-4 sm:p-6 lg:p-8">
          <TabContentSkeleton tab={tab} />
        </main>
      </div>
    </div>
  );
}

export function LandingPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-background">
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-5 w-5 rounded-md" />
            <Skeleton className="h-5 w-20" />
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-14" />
            <Skeleton className="hidden sm:block h-9 w-28 rounded-lg" />
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col justify-between px-6 sm:px-8 pt-16 sm:pt-24 overflow-hidden">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl space-y-5">
            <div className="space-y-3">
              <Skeleton className="h-10 sm:h-14 w-full" />
              <Skeleton className="h-10 sm:h-14 w-2/3" />
            </div>
            <Skeleton className="h-5 sm:h-6 w-full max-w-xl" />
            <div className="flex items-center gap-4 pt-2">
              <Skeleton className="h-11 w-48 rounded-lg" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
          <div className="mt-12 sm:mt-16 rounded-t-2xl border border-b-0 border-border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-muted/40">
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-4 w-36" />
            </div>
            <div className="grid grid-cols-4 lg:grid-cols-6 gap-2 p-4">
              {Array.from({ length: 18 }).map((_, idx) => (
                <Skeleton key={idx} className="h-20 w-full rounded-md" />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function LoginPortalSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="bg-card p-6 sm:p-8 rounded-xl w-full max-w-md text-left border border-border space-y-5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-7 w-24" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function AuthFormSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-left space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-7 w-24" />
          </div>
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
          <Skeleton className="h-11 sm:h-10 w-full rounded-md" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-3.5 w-60" />
        </CardFooter>
      </Card>
    </div>
  );
}

export function RegisterFormSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-left space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-7 w-24" />
          </div>
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
          <Skeleton className="h-11 sm:h-10 w-full rounded-md" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-3.5 w-40" />
        </CardFooter>
      </Card>
    </div>
  );
}

export function DevPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex justify-between items-center px-6 sm:px-12 py-4 border-b">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-7 w-24" />
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <Skeleton className="h-11 sm:h-10 w-20 rounded-lg" />
          <Skeleton className="h-11 sm:h-10 w-24 rounded-lg" />
        </div>
      </header>

      {/* Cover Banner */}
      <Skeleton className="w-full h-[40vh] md:h-[60vh] rounded-none" />

      {/* Team Grid */}
      <section className="flex-1 px-6 md:px-16 py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-10 md:h-12 w-72 mb-10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card key={idx} className="overflow-hidden border border-border">
                <Skeleton className="w-full aspect-[4/3] rounded-none" />
                <CardHeader className="text-left pt-6 pb-2 space-y-2">
                  <Skeleton className="h-6 w-44" />
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent className="pb-6 space-y-2">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-4/5" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-6 flex justify-center">
        <Skeleton className="h-4 w-64" />
      </footer>
    </div>
  );
}
