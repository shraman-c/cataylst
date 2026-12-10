"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, useTransition } from "react";
import { DashboardShellSkeleton } from "@/components/dashboard-skeleton";

function DynamicDashboardFallback() {
  const pathname = usePathname();
  return <DashboardShellSkeleton tab={getTabFromPath(pathname)} />;
}

const LazyCatalystDashboard = dynamic(() => import("@/components/catalyst-dashboard"), {
  loading: () => <DynamicDashboardFallback />,
});

interface ClientDashboardProps {
  user: any;
}

function getTabFromPath(path: string): string {
  const segments = path.split("/");
  const lastSegment = segments[segments.length - 1];

  switch (lastSegment) {
    case "dashboard":
      return "timetable";
    case "students":
      return "students";
    case "teachers":
      return "teachers";
    case "courses":
      return "courses";
    case "programs":
      return "programs";
    case "sections":
      return "sections";
    case "rooms":
      return "rooms";
    case "departments":
      return "departments";
    case "labs":
      return "labs";
    case "requests":
      return "requests";
    case "user-management":
      return "passwords";
    default:
      return "timetable";
  }
}

export default function ClientDashboard({ user }: ClientDashboardProps) {
  const pathname = usePathname();
  const currentTab = getTabFromPath(pathname);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const isFirstRenderRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleNavigateStart = useCallback(
    (nextTab: string, targetUrl: string) => {
      if (targetUrl === pathname) return;
      clearTimer();
      setPendingTab(nextTab);
      setIsTransitioning(true);
    },
    [pathname, clearTimer]
  );

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    clearTimer();
    setPendingTab(currentTab);
    setIsTransitioning(true);

    timerRef.current = setTimeout(() => {
      startTransition(() => {
        setIsTransitioning(false);
        setPendingTab(null);
      });
    }, 180);

    return clearTimer;
  }, [pathname, currentTab, clearTimer]);

  return (
    <Suspense fallback={<DashboardShellSkeleton tab={pendingTab || currentTab} />}>
      <LazyCatalystDashboard
        user={user}
        initialTab={currentTab}
        isRouteTransitioning={isTransitioning}
        pendingTab={pendingTab}
        onNavigateStart={handleNavigateStart}
      />
    </Suspense>
  );
}
