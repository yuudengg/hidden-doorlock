import type { EventDisplayStatus } from "../types/door";

interface EventRowProps {
  title: string;
  description: string;
  time: string;
  status: EventDisplayStatus;
}

const EventRow = ({ title, description, time, status }: EventRowProps) => {
  const dotColor = {
    OPEN: "bg-ok",
    LOCKED: "bg-sub",
    INTRUSION: "bg-alarm",
    OTHER: "bg-brand",
  };

  return (
    <div className="flex w-full items-center gap-3 py-3.5 border-t border-[#efece4]">
      <div
        className={`flex w-2.5 h-2.5 shrink-0 rounded-full ${dotColor[status]}`}
      />
      <div className="flex flex-col w-full gap-0.5">
        <div
          className={`${status === "INTRUSION" ? "text-alarm" : "text-[#1b2430]"} font-bold`}
        >
          {title}
        </div>
        <div className="text-sm text-sub">{description}</div>
      </div>
      <div className="text-sm text-sub shrink-0">{time}</div>
    </div>
  );
};

export default EventRow;
