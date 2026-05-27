import { useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/dist/style.css"; 
import { type MinMax } from "../types";

interface TimeframePickerProps {
  timeFrame: MinMax;
  setTimeFrame: React.Dispatch<React.SetStateAction<MinMax>>;
}

export function TimeframePicker({ timeFrame, setTimeFrame }: TimeframePickerProps) {
  // Local state to keep track of the active Date objects for the calendar UI
  const [range, setRange] = useState<DateRange | undefined>();

  const handleRangeSelect = (newRange: DateRange | undefined) => {
    setRange(newRange);

    // Calculate Unix timestamps (seconds instead of milliseconds)
    const minTimestamp = newRange?.from 
      ? Math.floor(newRange.from.getTime() / 1000).toString() 
      : "";
      
    const maxTimestamp = newRange?.to 
      ? Math.floor(newRange.to.getTime() / 1000).toString() 
      : "";

    // CRITICAL: Push the values back up to the parent component state
    setTimeFrame({
      min: minTimestamp,
      max: maxTimestamp
    });
  };

  return (
    <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 w-fit">
      <DayPicker
        mode="range"
        selected={range}
        onSelect={handleRangeSelect}
        classNames={{
          months: "space-y-4 text-xs",
          month: "space-y-4",
          month_caption: "flex justify-between pt-1 items-center font-medium text-slate-200 px-2",
          caption_label: "text-xs font-semibold",
          nav: "flex items-center gap-1",
          button_previous: "h-6 w-6 bg-slate-950 hover:bg-slate-800 rounded border border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-200 transition",
          button_next: "h-6 w-6 bg-slate-950 hover:bg-slate-800 rounded border border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-200 transition",
          month_grid: "w-full border-collapse space-y-1",
          weekdays: "flex text-slate-500 font-medium mb-1",
          weekday: "w-8 font-normal text-[10px] text-center",
          week: "flex w-full mt-0.5",
          day: "h-8 w-8 text-center text-xs p-0 relative focus-within:relative focus-within:z-20",
          day_button: "h-8 w-8 p-0 font-normal rounded-lg hover:bg-slate-800 text-slate-300 transition flex items-center justify-center",
          range_start: "bg-emerald-600 text-white hover:bg-emerald-600 rounded-r-none rounded-l-lg font-semibold",
          range_end: "bg-emerald-600 text-white hover:bg-emerald-600 rounded-l-none rounded-r-lg font-semibold",
          range_middle: "bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 rounded-none",
          selected: "bg-emerald-600 text-white font-semibold",
          today: "border border-slate-700 text-emerald-400 font-semibold",
          outside: "text-slate-600 opacity-50 pointer-events-none",
        }}
      />
      
      <div className="mt-4 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400 space-y-1">
        <p>Min Timestamp: <span className="text-emerald-400">{timeFrame.min || "empty"}</span></p>
        <p>Max Timestamp: <span className="text-emerald-400">{timeFrame.max || "empty"}</span></p>
      </div>
    </div>
  );
}
