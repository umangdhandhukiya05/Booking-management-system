"use server";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export type TavailableTables = {
  capacity: number;
  category: "window" | "booth" | "standard" | "outdoor" | null;
  created_at: string | null;
  id: string;
  is_active: boolean | null;
  is_booked?: boolean;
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
      | "checked-in"
      | null;
    booking_date: string;
  }[];
};

export async function getAvailableTables(
  date: string,
  guests: number,
  time: string,
): Promise<TavailableTables[]> {
  const supabase = await createClient();
  const { error, data: tables } = await supabase
    .from("tables")
    .select(
      `
      *,
      bookings(start_time, end_time, status, booking_date)
    `,
    )
    .eq("is_active", true)
    .gte("capacity", guests)
    .eq("bookings.booking_date", date)
    .neq("bookings.status", "cancelled");

  if (error) throw error;

  const tablesWithStatus = tables?.map((table) => {
    const hasOverlap = table.bookings.some((b: any) => {
      const bookingStart = b.start_time;
      const bookingEnd = b.end_time;
      const selectedStart = time;
      const selectedEnd = addMinutes(time, 90);

      return selectedStart < bookingEnd && selectedEnd > bookingStart;
    });

    return {
      ...table,
      is_booked: hasOverlap,
    };
  });

  return tablesWithStatus || [];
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

  const { data: bookingData, error: fetchError } = await supabase
    .from("bookings")
    .select("booking_date, start_time, status")
    .eq("id", bookingId)
    .single();

  if (fetchError || !bookingData) {
    throw new Error("Booking not found.");
  }

  const bookingDateTime = new Date(
    `${bookingData.booking_date}T${bookingData.start_time}`,
  );
  const now = new Date();

  const diffInMs = bookingDateTime.getTime() - now.getTime();
  const twentyFourHoursInMs = 24 * 60 * 60 * 1000;

  if (diffInMs < twentyFourHoursInMs) {
    throw new Error(
      "Cancellations must be made at least 24 hours in advance. Please call the cafe.",
    );
  }

  const { error: updateError } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (updateError) {
    throw new Error("Database error occurred while cancelling.");
  }

  revalidatePath("/my-bookings");
  return { success: true };
}

export async function cleanupOldBooking() {
  const supabase = await createClient();

  const { error } = await supabase.rpc("handle_completed_bookings");

  if (error) {
    console.error(
      "RPC Error Details:",
      error.message,
      error.hint,
      error.details,
    );

    throw new Error(`Cleanup failed: ${error.message}`);
  }
  revalidatePath("/my-bookings");
}

function addMinutes(time: string, mins: number) {
  const [h, m] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(h, m + mins);
  return date.toTimeString().split(" ")[0]; // Returns HH:mm:ss
}
