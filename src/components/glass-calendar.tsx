import * as React from "react";

import { Settings, Plus, Edit2, ChevronLeft, ChevronRight } from "lucide-react";

import { format, addMonths, subMonths, isSameDay, isToday, getDate, getDaysInMonth, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth } from "date-fns";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

// --- TYPE DEFINITIONS ---

interface Day {
  date: Date;
  isToday: boolean;
  isSelected: boolean;
}

interface GlassCalendarProps extends React.HTMLAttributes<HTMLDivElement> {
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
  className?: string;
  events?: Array<{ date: Date | string; [key: string]: any }>;
}

// --- HELPER TO HIDE SCROLLBAR ---

const ScrollbarHide = () => (
  <style>{`
    .scrollbar-hide::-webkit-scrollbar {
      display: none;
    }
    .scrollbar-hide {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
  `}</style>
);

// --- MAIN COMPONENT ---

export const GlassCalendar = React.forwardRef<HTMLDivElement, GlassCalendarProps>(
  ({ className, selectedDate: propSelectedDate, onDateSelect, events = [], ...props }, ref) => {
    const [currentMonth, setCurrentMonth] = React.useState(propSelectedDate || new Date());
    const [selectedDate, setSelectedDate] = React.useState(propSelectedDate || new Date());

    // Generate calendar grid with all days (including previous/next month days to fill weeks)
    const monthDays = React.useMemo(() => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 }); // Start from Sunday
        const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 }); // End on Saturday
        
        const days: Day[] = [];
        let currentDate = calendarStart;

        // Generate all days from calendar start to calendar end
        while (currentDate <= calendarEnd) {
            days.push({
                date: new Date(currentDate),
                isToday: isToday(currentDate),
                isSelected: isSameDay(currentDate, selectedDate),
            });
            currentDate = addDays(currentDate, 1);
        }

        return days;
    }, [currentMonth, selectedDate]);

    // Check if a date has events
    const hasEvents = (date: Date) => {
      if (!events || events.length === 0) return false;
      return events.some(event => {
        const eventDate = new Date(event.date);
        return isSameDay(eventDate, date);
      });
    };

    // Check if date is in current month
    const isCurrentMonth = (date: Date) => {
      return isSameMonth(date, currentMonth);
    };

    // Weekday headers
    const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const handleDateClick = (date: Date) => {
      setSelectedDate(date);
      onDateSelect?.(date);
    };
    
    const handlePrevMonth = () => {
        setCurrentMonth(subMonths(currentMonth, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(addMonths(currentMonth, 1));
    };

    return (
      <div
        ref={ref}
        className={cn(
          "w-full h-full rounded-xl p-3 shadow-2xl overflow-hidden flex flex-col",
          "bg-transparent backdrop-blur-xl",
          "text-white font-sans",
          className
        )}
        {...props}
      >
        <ScrollbarHide />

        {/* Header: Tabs and Settings */}
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <div className="flex items-center gap-1 rounded-lg bg-black/20 p-1">
            <button className="rounded-md bg-white px-3 py-1 text-xs font-bold text-black shadow-md leading-none">
              Weekly
            </button>
            <button className="rounded-md px-3 py-1 text-xs font-semibold text-white/60 transition-colors hover:text-white leading-none">
              Monthly
            </button>
          </div>
          <button className="p-1.5 text-white/70 transition-colors hover:bg-black/20 rounded-full flex items-center justify-center">
            <Settings className="h-4 w-4" />
          </button>
        </div>

        {/* Date Display and Navigation */}
        <div className="my-3 flex items-center justify-between flex-shrink-0">
            <motion.div
              key={format(currentMonth, "MMMM yyyy")}
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3 }}
              className="text-2xl font-bold tracking-tight leading-none"
            >
                {format(currentMonth, "MMMM yyyy")}
            </motion.div>
            <div className="flex items-center gap-2">
                <button onClick={handlePrevMonth} className="p-1.5 rounded-full text-white/70 transition-colors hover:bg-black/20 flex items-center justify-center">
                    <ChevronLeft className="h-4 w-4" />
                </button>
                <button onClick={handleNextMonth} className="p-1.5 rounded-full text-white/70 transition-colors hover:bg-black/20 flex items-center justify-center">
                    <ChevronRight className="h-4 w-4" />
                </button>
            </div>
        </div>

        {/* Monthly Calendar Grid */}
        <div className="mb-3 flex-1 min-h-0 flex flex-col overflow-y-auto scrollbar-hide">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-2 mb-3 flex-shrink-0 px-1">
                {weekDays.map((dayName) => (
                    <div key={dayName} className="flex justify-center py-1.5">
                        <span className="text-sm font-bold text-white/60 text-center">
                            {dayName}
                        </span>
                    </div>
                ))}
            </div>
            
            {/* Calendar Grid - 7 columns for days of week - shows ALL dates */}
            <div className="grid grid-cols-7 gap-2 flex-shrink-0 px-1">
                {monthDays.map((day) => {
                    const isCurrentMonthDate = isCurrentMonth(day.date);
                    return (
                        <button
                            key={format(day.date, "yyyy-MM-dd")}
                            onClick={() => handleDateClick(day.date)}
                            className={cn(
                                "h-10 w-full flex items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200 relative",
                                {
                                    // Selected date - gradient background
                                    "bg-gradient-to-br from-pink-500 to-orange-400 text-white shadow-lg transform scale-105": day.isSelected,
                                    // Today (not selected) - subtle background
                                    "bg-white/10 text-white border border-white/20": day.isToday && !day.isSelected && isCurrentMonthDate,
                                    // Current month dates (not today, not selected) - transparent with hover
                                    "text-white bg-transparent hover:bg-white/10 hover:transform hover:scale-105": !day.isSelected && !day.isToday && isCurrentMonthDate,
                                    // Previous/Next month dates - muted and less visible
                                    "text-white/30 bg-transparent hover:bg-white/5": !isCurrentMonthDate,
                                }
                            )}
                        >
                            <span className="leading-none z-10 relative">
                                {getDate(day.date)}
                            </span>
                            
                            {/* Indicator dots - at bottom of cell */}
                            {isCurrentMonthDate && (
                                <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-0.5 z-20">
                                    {day.isToday && !day.isSelected && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-pink-400"></span>
                                    )}
                                    {hasEvents(day.date) && !day.isSelected && !day.isToday && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span>
                                    )}
                                    {hasEvents(day.date) && day.isToday && !day.isSelected && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span>
                                    )}
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
        
        {/* Divider */}
        <div className="mt-auto h-px bg-white/20 flex-shrink-0" />

        {/* Footer Actions */}
        <div className="mt-2 flex items-center justify-between gap-3 flex-shrink-0">
           <button className="flex items-center gap-1.5 text-xs font-medium text-white/70 transition-colors hover:text-white">
             <Edit2 className="h-3.5 w-3.5 flex-shrink-0" />
             <span className="leading-none">Add a note...</span>
           </button>
           <button className="flex items-center gap-1.5 rounded-lg bg-black/20 px-2.5 py-1.5 text-xs font-bold text-white shadow-md transition-colors hover:bg-black/30">
             <Plus className="h-3.5 w-3.5 flex-shrink-0" />
             <span className="leading-none">New Event</span>
           </button>
        </div>
      </div>
    );
  }
);

GlassCalendar.displayName = "GlassCalendar";

