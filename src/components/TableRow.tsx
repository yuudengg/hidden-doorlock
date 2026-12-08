import type { EventDisplayStatus } from "../types/door";

interface TableRowProps {
  time: string;
  title: string;
  description: string;
  method: string;
  status: EventDisplayStatus;
}

const TableRow = ({
  time,
  title,
  description,
  method,
  status,
}: TableRowProps) => {
  const dotColor = {
    OPEN: "bg-ok",
    LOCKED: "bg-sub",
    INTRUSION: "bg-alarm",
    OTHER: "bg-brand",
  };

  return (
    <div className="flex w-full items-center px-6 py-3.75 border-t border-[#efece4]">
      <div className="w-[11%] text-sm text-sub">{time}</div>

      <div className="flex items-center w-[21%] gap-2.5">
        <div
          className={`flex w-2.5 h-2.5 shrink-0 rounded-full ${dotColor[status]}`}
        />
        <div className={`${status === "INTRUSION" ? "text-alarm" : "text-[#1B2430]"} font-bold`}>
          {title}
        </div>
      </div>

      <div className="w-[50%] text-sm text-[#1B2430]">{description}</div>

      <div className="w-[18%] text-sm text-sub">{method}</div>
    </div>
  );
};

export default TableRow;
