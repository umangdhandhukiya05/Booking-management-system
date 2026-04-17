"use client";

import { useState, useEffect } from "react";

import TableGrid from "@/components/TableGrid";
import {
  finalizeBooking,
  getAvailableTables,
  TavailableTables,
} from "../actions/booking";
import { TIME_SLOTS } from "@/constants/config";
import toast from "react-hot-toast";

export default function BookingPage() {
  const [tables, setTables] = useState<TavailableTables[]>([]);
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedTime, setSelectedTime] = useState("12:00");
  const [isBooking, setIsBooking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function loadTables() {
      setIsLoading(true);
      try {
        const available = await getAvailableTables(date, guests, selectedTime);

        if (isCurrent) {
          setTables(available);
        }
      } catch (error) {
        console.error("Failed to fetch tables:", error);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadTables();

    return () => {
      isCurrent = false;
    };
  }, [date, guests, selectedTime]);

  const handleConfirm = async () => {
    setIsBooking(true);
    try {
      await finalizeBooking(selectedTable!, date, selectedTime, guests);
      toast.success("Your table is successfully booked");
      setSelectedTable(null);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Cafe Table Booking
      </h1>

      <div className="flex gap-4 mb-8 bg-gray-50 p-6 rounded-xl border border-gray-200">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-2 border rounded"
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Guests</label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full p-2 py-2.5 border rounded"
          >
            {[1, 2, 3, 4, 5, 6, 8].map((num) => (
              <option key={num} value={num}>
                {num} People
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-8">
        <label className="block text-sm font-medium mb-2 ">
          Available Times
        </label>
        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => {
            const [hours, minutes] = slot.split(":").map(Number);
            const slotDate = new Date(date);
            slotDate.setHours(hours, minutes, 0, 0);
            const now = new Date();
            const isPast = slotDate < now;

            return (
              <button
                key={slot}
                type="button"
                disabled={isPast}
                onClick={() => setSelectedTime(slot)}
                className={`px-4 py-2 rounded-full border transition-all ${
                  isPast
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" // Style for past slots
                    : selectedTime === slot
                      ? "bg-orange-600 text-white border-orange-600 shadow-md"
                      : "bg-white text-gray-700 border-gray-300 hover:border-orange-500"
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-4">Select a Table</h2>
      <div className="flex flex-wrap gap-4 flex-row w-full">
        {tables.map((table) => (
          <TableGrid
            key={table.id}
            table={table}
            selectedTableId={selectedTable}
            onSelect={(id: any) => setSelectedTable(id)}
          />
        ))}
      </div>

      {selectedTable && (
        <button
          disabled={isBooking || !selectedTable}
          onClick={handleConfirm}
          className="mt-8 w-full bg-orange-600 text-white py-4 rounded-lg font-bold hover:bg-orange-700 transition-colors"
        >
          Confirm Booking for Table{" "}
          {tables.find((t) => t.id === selectedTable)?.table_number}
        </button>
      )}
    </div>
  );
}
