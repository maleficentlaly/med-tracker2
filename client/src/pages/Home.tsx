import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { CalendarView } from "@/components/CalendarView";
import { CategoryManager } from "@/components/CategoryManager";
import { useLogs } from "@/hooks/use-logs";
import { Trophy, Flame, CalendarCheck } from "lucide-react";
import { parseISO, startOfToday, subDays, format } from "date-fns";

export default function Home() {
  const { data: logs = [] } = useLogs();

  let currentStreak = 0;
  const today = startOfToday();
  const dateStrings = new Set(logs.map(l => l.date));

  let checkDate = today;
  const todayStr = format(checkDate, "yyyy-MM-dd");

  if (!dateStrings.has(todayStr)) {
    checkDate = subDays(today, 1);
    const yesterdayStr = format(checkDate, "yyyy-MM-dd");
    if (!dateStrings.has(yesterdayStr)) {
      currentStreak = 0;
    }
  }

  if (currentStreak !== 0 || dateStrings.has(format(checkDate, "yyyy-MM-dd"))) {
    while (true) {
      const str = format(checkDate, "yyyy-MM-dd");
      if (dateStrings.has(str)) {
        currentStreak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }
  }

  const uniqueDates = new Set(logs.map(l => l.date));
  const totalDays = uniqueDates.size;

  const last30Days = 30;
  const thirtyDaysAgo = subDays(today, 29);
  const datesInLast30 = new Set<string>();

  logs.forEach(log => {
    const logDate = parseISO(log.date);
    if (logDate >= thirtyDaysAgo && logDate <= today) {
      datesInLast30.add(log.date);
    }
  });

  const completionRate = Math.round((datesInLast30.size / last30Days) * 100);

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Header />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-in slide-in-from-bottom-4 duration-700 delay-100 fill-mode-both">
          <StatsCard
            label="Current Streak"
            value={`${currentStreak} days`}
            icon={Flame}
            color="primary"
          />
          <StatsCard
            label="Total Completions"
            value={totalDays}
            icon={Trophy}
            color="secondary"
          />
          <StatsCard
            label="Last 30 Days"
            value={`${completionRate}%`}
            icon={CalendarCheck}
            color="accent"
          />
        </div>

        <div className="animate-in slide-in-from-bottom-8 duration-700 delay-200 fill-mode-both">
          <CalendarView />
        </div>

        <div className="mt-12 animate-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
          <CategoryManager />
        </div>
      </div>
    </div>
  );
}
