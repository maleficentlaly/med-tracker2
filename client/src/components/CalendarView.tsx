import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { useLogs, useToggleLog, useClearDate, useCategories } from "@/hooks/use-logs";
import { format, parseISO } from "date-fns";
import { Loader2, X, Check } from "lucide-react";
import { type DailyLog } from "@shared/schema";
import { getColorStyles } from "@/lib/colors";

export function CalendarView() {
  const { data: logs, isLoading: logsLoading } = useLogs();
  const { data: categories = [], isLoading: catsLoading } = useCategories();
  const toggleLog = useToggleLog();
  const clearDate = useClearDate();
  const [pickerDate, setPickerDate] = useState<Date | null>(null);
  const isPending = toggleLog.isPending || clearDate.isPending;

  if (logsLoading || catsLoading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" data-testid="loading-spinner" />
      </div>
    );
  }

  const logsByDate = new Map<string, DailyLog[]>();
  logs?.forEach((log) => {
    const existing = logsByDate.get(log.date) || [];
    existing.push(log);
    logsByDate.set(log.date, existing);
  });

  const uniqueDateStrings = Array.from(new Set(logs?.map((log) => log.date) || []));
  const completedDates = uniqueDateStrings.map(d => parseISO(d));

  const handleDayClick = (date: Date) => {
    if (isPending) return;
    setPickerDate(date);
  };

  const handleCategoryToggle = (color: string, note: string) => {
    if (!pickerDate || isPending) return;
    const dateStr = format(pickerDate, "yyyy-MM-dd");
    const dayLogs = logsByDate.get(dateStr) || [];
    const isActive = dayLogs.some(l => l.color === color);
    toggleLog.mutate({ date: pickerDate, color, note, isActive });
  };

  const handleClear = () => {
    if (!pickerDate || isPending) return;
    clearDate.mutate(pickerDate);
    setPickerDate(null);
  };

  return (
    <div className="relative">
      <div className="bg-white dark:bg-card rounded-3xl shadow-xl shadow-primary/5 border border-primary/5 overflow-visible">
        <div className="p-4 md:p-8 flex justify-center w-full">
          <Calendar
            mode="multiple"
            selected={completedDates}
            onDayClick={handleDayClick}
            className="rounded-md w-full max-w-full"
            classNames={{
              month: "w-full space-y-4",
              table: "w-full border-collapse space-y-1",
              head_row: "flex w-full justify-between mb-2",
              row: "flex w-full justify-between mt-2",
              cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-transparent focus-within:relative focus-within:z-20",
              day: "h-12 w-12 md:h-16 md:w-16 p-0 font-normal aria-selected:opacity-100 hover:bg-secondary rounded-full flex items-center justify-center text-lg transition-all duration-200",
              day_selected:
                "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground shadow-md shadow-primary/20",
              day_today:
                "bg-accent/50 text-accent-foreground border-2 border-primary/20",
              day_outside: "text-muted-foreground opacity-50",
              day_disabled: "text-muted-foreground opacity-50",
              day_hidden: "invisible",
            }}
            components={{
              Day: ({ date, ...props }) => {
                const dateStr = format(date, "yyyy-MM-dd");
                const dayLogs = logsByDate.get(dateStr) || [];
                const isToday = format(new Date(), "yyyy-MM-dd") === dateStr;
                const isOutside = props.displayMonth && date.getMonth() !== props.displayMonth.getMonth();

                if (isOutside) {
                  return (
                    <button
                      className="h-12 w-12 md:h-16 md:w-16 p-0 rounded-full flex items-center justify-center text-lg text-muted-foreground opacity-50"
                      onClick={() => handleDayClick(date)}
                      data-testid={`day-${dateStr}`}
                    >
                      {date.getDate()}
                    </button>
                  );
                }

                if (dayLogs.length > 0) {
                  if (dayLogs.length === 1) {
                    const colors = getColorStyles(dayLogs[0].color);
                    return (
                      <button
                        className={`h-12 w-12 md:h-16 md:w-16 p-0 rounded-full flex items-center justify-center text-lg font-semibold transition-all duration-200 shadow-md ${colors.bg} ${colors.text} ring-2 ${colors.ring}`}
                        onClick={() => handleDayClick(date)}
                        data-testid={`day-${dateStr}`}
                        title={dayLogs[0].note || ""}
                      >
                        {date.getDate()}
                      </button>
                    );
                  }

                  const segmentColors = dayLogs.map(l => getColorStyles(l.color).hex);

                  return (
                    <button
                      className="h-12 w-12 md:h-16 md:w-16 p-0 rounded-full flex items-center justify-center relative transition-all duration-200 shadow-md"
                      onClick={() => handleDayClick(date)}
                      data-testid={`day-${dateStr}`}
                      title={dayLogs.map(l => l.note).filter(Boolean).join(", ")}
                    >
                      <svg
                        viewBox="0 0 36 36"
                        className="absolute inset-0 w-full h-full rounded-full"
                      >
                        {segmentColors.map((hex, i) => {
                          const total = segmentColors.length;
                          const segmentSize = 100 / total;
                          const offset = segmentSize * i - 25;
                          return (
                            <circle
                              key={i}
                              cx="18"
                              cy="18"
                              r="16"
                              fill="none"
                              stroke={hex}
                              strokeWidth="32"
                              strokeDasharray={`${segmentSize} ${100 - segmentSize}`}
                              strokeDashoffset={-offset}
                              pathLength="100"
                            />
                          );
                        })}
                      </svg>
                      <span className="relative z-10 text-white font-semibold text-xs md:text-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
                        {date.getDate()}
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    className={`h-12 w-12 md:h-16 md:w-16 p-0 rounded-full flex items-center justify-center text-lg font-normal transition-all duration-200 hover:bg-secondary ${
                      isToday
                        ? "bg-accent/50 text-accent-foreground border-2 border-primary/20 font-bold"
                        : "text-foreground"
                    }`}
                    onClick={() => handleDayClick(date)}
                    data-testid={`day-${dateStr}`}
                  >
                    {date.getDate()}
                  </button>
                );
              },
            }}
          />
        </div>

        {categories.length > 0 && (
          <div className="bg-secondary/30 p-4 border-t border-secondary">
            <div className="flex flex-wrap items-center justify-center gap-4">
              {categories.map((cat) => {
                const colors = getColorStyles(cat.color);
                return (
                  <div
                    key={cat.id}
                    className="flex items-center gap-1.5"
                    data-testid={`legend-${cat.id}`}
                  >
                    <span className={`w-3 h-3 rounded-full ${colors.dot}`} />
                    <span className="text-sm text-muted-foreground font-medium">
                      {cat.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {pickerDate && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setPickerDate(null)}
            data-testid="picker-backdrop"
          />
          <div
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white dark:bg-card rounded-2xl shadow-2xl border border-border p-5 w-[300px] max-h-[80vh] overflow-y-auto"
            data-testid="color-picker"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="text-base font-semibold text-foreground">
                {format(pickerDate, "MMM d, yyyy")}
              </h3>
              <button
                onClick={() => setPickerDate(null)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-close-picker"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Tap to toggle categories on or off
            </p>

            <div className="flex flex-col gap-2">
              {categories.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No categories yet. Add some in settings below.
                </p>
              )}
              {categories.map((cat) => {
                const colors = getColorStyles(cat.color);
                const dateStr = format(pickerDate, "yyyy-MM-dd");
                const dayLogs = logsByDate.get(dateStr) || [];
                const isActive = dayLogs.some(l => l.color === cat.color);

                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryToggle(cat.color, cat.name)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? `${colors.bg} ${colors.text} shadow-md`
                        : "hover:bg-secondary text-foreground"
                    }`}
                    data-testid={`button-category-${cat.id}`}
                  >
                    <span className={`w-4 h-4 rounded-full ${colors.dot} ${isActive ? "ring-2 ring-white/50" : ""}`} />
                    <span className="font-medium text-sm flex-1 text-left">{cat.name}</span>
                    {isActive && <Check className="w-4 h-4" />}
                  </button>
                );
              })}

              {(logsByDate.get(format(pickerDate, "yyyy-MM-dd")) || []).length > 0 && (
                <button
                  onClick={handleClear}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:bg-destructive/10 text-destructive mt-1 border border-destructive/20"
                  data-testid="button-clear-date"
                >
                  <X className="w-5 h-5" />
                  <span className="font-medium text-sm">Clear all for this day</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
