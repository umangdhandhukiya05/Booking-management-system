"use server";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export type TavailableTables = {
  capacity: number;
  category: "window" | "booth" | "standard" | "outdoor" | null;
  created_at: string | null;
  id: string;
  is_active: boolean | null;
  table_number: string;
  updated_at: string | null;
  bookings: {
    start_time: string;
    end_time: string;
    status:
      | "pending"
      | "confirmed"
      | "cancelled"
      | "completed"
      | "no-show"
      | null;
  }[];
}[];

export async function getAvailableTables(
  date: string,
  guests: number,
  time: string,
): Promise<TavailableTables> {
  const supabase = await createClient();
  const { error, data: tables } = await supabase
    .from("tables")
    .select(
      `
      *,
      bookings(start_time, end_time, status)
    `,
    )
    .eq("is_active", true)
    .gte("capacity", guests)
    .eq("bookings.booking_date", date)
    .neq("bookings.status", "cancelled");

  if (error) throw error;

  const availableTables = tables?.filter((table) => {
    const hasOverlap = table.bookings.some((b: any) => {
      const bookingStart = b.start_time;
      const bookingEnd = b.end_time;
      const selectedStart = time;
      const selectedEnd = addMinutes(time, 90);

      return selectedStart < bookingEnd && selectedEnd > bookingStart;
    });

    return !hasOverlap;
  });

  return availableTables;
}

export async function finalizeBooking(
  tableId: string,
  date: string,
  time: string,
  guests: number,
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("You must be logged in to book.");
  }

  const [hours, minutes] = time.split(":").map(Number);
  const end = new Date();
  end.setHours(hours, minutes + 90);
  const endTimeFormatted = end.toTimeString().split(" ")[0];
  const startTimeFormatted =
    time.includes(":") && time.split(":").length === 2 ? `${time}:00` : time;

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      user_id: user.id,
      table_id: tableId,
      booking_date: date,
      start_time: startTimeFormatted,
      end_time: endTimeFormatted,
      guest_count: guests,
      status: "confirmed",
    })
    .select();

  if (error) {
    console.error("Supabase Insert Error:", error);
    throw new Error(`DB Error: ${error.message}`);
  }

  revalidatePath("/booking");
  revalidatePath("/my-bookings");

  return data;
}

export async function cancelBooking(bookingId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (error) {
    console.error("Supabase Update Error:", error);
    if (error.code === "42501") {
      throw new Error(
        "Cancellations must be made at least 24 hours in advance. Please call the cafe.",
      );
    }
    throw new Error("Could not cancel booking. Try again later.");
  }
  revalidatePath("/my-bookings");
  return { success: true };
}

function addMinutes(time: string, mins: number) {
  const [h, m] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(h, m + mins);
  return date.toTimeString().split(" ")[0]; // Returns HH:mm:ss
}
