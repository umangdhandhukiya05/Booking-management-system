"use client";

import { TavailableTables } from "@/app/actions/booking";
import { STATUS_COLORS } from "@/constants/config";

export default function TableGrid({
  table,
  onSelect,
  selectedTableId,
}: {
  table: TavailableTables;
  onSelect: (id: string) => void;
  selectedTableId: string | null;
}) {
  const currentStatus = table.is_booked ? "occupied" : "available";

  return (
    <button
      key={table.id}
      onClick={() => !table.is_booked && onSelect(table.id)}
      className={`
      p-6 rounded-lg border-2 transition-all relative
      ${
        table.is_booked
          ? "bg-amber-50 border-amber-200 cursor-not-allowed"
          : "bg-white border-gray-200 hover:border-orange-500"
      }
      ${selectedTableId === table.id ? "border-orange-500 ring-2 ring-orange-200" : ""}
    `}
    >
      <p className="font-bold text-lg">Table {table.table_number}</p>

      <div className="flex flex-col items-center gap-2 mt-2">
        <div
          className={`px-3 py-1 text-xs font-bold rounded-full border ${STATUS_COLORS[currentStatus]}`}
        >
          {currentStatus.toUpperCase()}
        </div>

        <p className="text-sm text-gray-500">{table.capacity} Seats</p>
      </div>

      {table.is_booked && (
        <div className="absolute top-2 right-2 text-xs text-amber-600 font-medium">
          Busy until {table.bookings[0]?.end_time.slice(0, 5)}
        </div>
      )}
    </button>
  );
}
