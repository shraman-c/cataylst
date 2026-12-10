"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GraduationCap, UserCheck } from "lucide-react";
import { CatalystIcon } from "@/components/icons";

export default function LoginLandingPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="bg-card text-card-foreground p-6 sm:p-8 rounded-xl w-full max-w-md text-left border border-border"
      >
        <div className="flex items-center gap-2.5 mb-6">
          <CatalystIcon className="h-5 w-5 text-primary" />
          <span className="text-lg font-headline font-medium tracking-tight text-foreground">
            Catalyst
          </span>
        </div>

        <h1 className="font-headline text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.15] text-foreground mb-2">
          Sign in to Catalyst
        </h1>

        <p className="text-muted-foreground text-sm leading-relaxed mb-6">
          Choose a portal to view or manage your schedule
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => router.push("/login/student-login")}
            className="w-full min-h-[48px] px-4 py-3 rounded-lg text-sm font-medium bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors duration-150 border border-border flex items-center gap-3 text-left"
          >
            <span className="w-4 flex items-center justify-center">
              <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span>Student login</span>
          </button>

          <button
            onClick={() => router.push("/login/emp-login")}
            className="w-full min-h-[48px] px-4 py-3 rounded-lg text-sm font-medium bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors duration-150 border border-border flex items-center gap-3 text-left"
          >
            <span className="w-4 flex items-center justify-center">
              <UserCheck className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span>Faculty & admin login</span>
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-border">
          <Link
            href="/"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-150"
          >
            Back to overview
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
