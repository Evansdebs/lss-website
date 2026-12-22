"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, isSameDay, startOfMonth, subMonths } from "date-fns";
import type { PublicEvent } from "@/lib/data/public";
import { IMAGES } from "@/data/home";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

type Tab = "upcoming" | "past" | "calendar";

export function EventsBrowser({ events }: { events: PublicEvent[] }) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const [month, setMonth] = useState(() => new Date());

  const nowIso = useMemo(() => new Date().toISOString(), []);
  const upcoming = useMemo(
    () => events.filter((e) => e.starts_at >= nowIso).sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    [events, nowIso],
  );
  const past = useMemo(
    () => events.filter((e) => e.starts_at < nowIso).sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
    [events, nowIso],
  );

  const list = tab === "upcoming" ? upcoming : past;

  const days = useMemo(() => {
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    return { offset: getDay(start), days: eachDayOfInterval({ start, end }) };
  }, [month]);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-line bg-white p-1" role="tablist" aria-label="Event views">
          {(
            [
              ["upcoming", `Upcoming (${upcoming.length})`],
              ["past", `Past (${past.length})`],
              ["calendar", "Calendar View"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                tab === id ? "bg-primary text-white shadow-[var(--shadow-soft)]" : "text-muted hover:text-primary",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "calendar" ? (
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl">{format(month, "MMMM yyyy")}</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => setMonth((m) => subMonths(m, 1))} aria-label="Previous month" className="grid size-10 place-items-center rounded-full border border-line hover:bg-bg">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month" className="grid size-10 place-items-center rounded-full border border-line hover:bg-bg">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase text-muted">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-2">{d}</div>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: days.offset }).map((_, i) => <div key={`e-${i}`} className="min-h-16 rounded-xl bg-bg/40 sm:min-h-24" />)}
            {days.days.map((day) => {
              const dayEvents = events.filter((e) => isSameDay(new Date(e.starts_at), day));
              return (
                <div key={day.toISOString()} className={cn("min-h-16 rounded-xl border p-1.5 sm:min-h-24 sm:p-2", dayEvents.length ? "border-accent bg-accent-100/40" : "border-line bg-white")}>
                  <span className="text-xs font-semibold text-primary">{format(day, "d")}</span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.map((e) => (
                      <Link key={e.slug} href={`/events/${e.slug}`} className="block truncate rounded bg-primary px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-primary-700">
                        {e.title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-12 text-center text-muted">
          No {tab} events at the moment.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((e) => {
            const d = new Date(e.starts_at);
            return (
              <article key={e.slug} className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                <Link href={`/events/${e.slug}`} className="relative block">
                  <SmartImage
                    src={e.cover_image || IMAGES.group}
                    alt={e.title}
                    fill
                    sizes="(min-width:1024px) 33vw, 100vw"
                    applyContainerSizing
                    wrapperClassName="aspect-[16/10]"
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute left-4 top-4 rounded-2xl bg-white px-3 py-2 text-center shadow-[var(--shadow-card)]">
                    <span className="block font-[family-name:var(--font-heading)] text-2xl font-extrabold leading-none text-primary">{format(d, "dd")}</span>
                    <span className="text-xs font-semibold uppercase text-accent-600">{format(d, "MMM")}</span>
                  </div>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" aria-hidden />{format(d, "EEE, d MMM yyyy")}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{format(d, "HH:mm")}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{e.location}</span>
                  </div>
                  <h2 className="mt-3 text-xl">
                    <Link href={`/events/${e.slug}`} className="transition-colors group-hover:text-accent-600">{e.title}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm text-muted">{e.summary}</p>
                  <Link href={`/events/${e.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-accent-600">
                    Event details <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
