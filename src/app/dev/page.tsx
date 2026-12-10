"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CatalystIcon } from "@/components/icons";
import Link from "next/link";
import Image from "next/image";

const team = [
  {
    name: "Shraman Chaudhuri",
    role: "Team Lead",
    desc: "Oversees end-to-end testing and release verification across scheduling flows",
    img: "/team/shraman.jpeg",
  },
  {
    name: "Pragati Kumari",
    role: "Scheduling Algorithms",
    desc: "Develops constraint-satisfaction and genetic optimization models for timetables",
    img: "/team/pragati.png",
  },
  {
    name: "Maisa Simran Hossain",
    role: "UI/UX Designer",
    desc: "Designs accessible interfaces and schedule layouts for faculty and students",
    img: "/team/simran.jpeg",
  },
  {
    name: "Sreeza Das",
    role: "DevOps & Integrations",
    desc: "Maintains deployment pipelines, database storage, and environment configuration",
    img: "/team/sreeza.jpeg",
  },
  {
    name: "Raunak Ghosh",
    role: "Frontend & Architecture",
    desc: "Builds multi-institution APIs and scheduling workflows for complex departments",
    img: "/team/raunak.jpg",
  },
  {
    name: "Spandan Dhar",
    role: "Full-Stack Developer",
    desc: "Works on backend API routes, validation schemas, and database queries",
    img: "/team/nadnaps.jpg",
  },
];

export default function MeetTheDevelopers() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Quiet Header */}
      <header className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-6 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
            <CatalystIcon className="h-5 w-5 text-primary" />
            <span className="font-headline text-lg font-medium tracking-tight text-foreground">
              Catalyst
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] px-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
            >
              Home
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center min-h-[44px] h-10 px-5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors duration-150"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Cover Photo with soft bottom blend */}
      <section className="relative w-full h-64 md:h-[52vh] bg-background">
        <Image
          src={isMobile ? "/team/team-grp-mobile.jpeg" : "/team/team-grp.jpeg"}
          alt="Catalyst team members"
          fill
          sizes="100vw"
          style={{ maskImage: "linear-gradient(to bottom, #000 72%, transparent)" }}
          className="object-cover object-center md:object-[10%_20%]"
          priority
        />
      </section>

      {/* Team Grid */}
      <section className="flex-1 px-6 sm:px-8 py-12">
        <div className="max-w-7xl mx-auto">
          <h1 className="font-headline text-3xl md:text-4xl font-medium tracking-[-0.02em] leading-[1.15] text-left mb-8 text-foreground">
            Meet the developers
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map((member) => (
              <Card key={member.name} className="overflow-hidden border border-border bg-card">
                <div className="relative w-full aspect-[4/3] bg-muted">
                  <Image
                    src={member.img}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <CardHeader className="text-left p-5 pb-2">
                  <CardTitle className="text-lg font-medium">{member.name}</CardTitle>
                  <p className="text-primary text-sm font-medium">{member.role}</p>
                </CardHeader>

                <CardContent className="px-5 pb-5 pt-0">
                  <p className="text-muted-foreground text-sm leading-relaxed text-left">
                    {member.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-border bg-background text-muted-foreground text-center py-6 px-6 text-sm">
        © {new Date().getFullYear()} Catalyst Team — Built by students
      </footer>
    </div>
  );
}
