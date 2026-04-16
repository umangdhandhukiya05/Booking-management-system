"use client";

import { TavailableTables } from "@/app/actions/booking";

export default function TableGrid({
  tables,
  onSelect,
  selectedTableId,
}: {
  tables: TavailableTables;
  onSelect: (id: string) => void;
  selectedTableId: string | null;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
      {tables.map((table) => {
        const isLarge = table.capacity > 4;
        const categoryIcons = {
          window: "🪟",
          booth: "🛋️",
          outdoor: "🌿",
          standard: "🍽️",
        };
        return (
          <button
            key={table.id}
            onClick={() => onSelect(table.id)}
            className={`
              p-6 rounded-lg border-2 transition-all
              ${isLarge ? "col-span-2 bg-slate-100" : "col-span-1 bg-white"}
              ${selectedTableId === table.id ? "border-orange-500 ring-2 ring-orange-200" : "border-gray-200"}
            `}
          >
            <p className="font-bold text-lg">Table {table.table_number}</p>
            <p className="text-sm text-gray-500">{table.capacity} Seats</p>
            <div className="mt-2 flex justify-center">
              <span className="text-2xl">
                {categoryIcons[table.category!] || "🍽️"}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
