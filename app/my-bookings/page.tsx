import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import CancelButton from "@/components/CancelButton"; // Import the new component
import { cleanupOldBooking } from "../actions/booking";

export default async function MyBookingsPage() {
  const supabase = await createClient();

  await supabase.rpc("handle_completed_bookings");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: myBookings, error } = await supabase
    .from("bookings")
    .select(
      `
      *,
      tables (
        table_number,
        category
      )
    `,
    )
    .eq("user_id", user.id)
    .order("booking_date", { ascending: true });

  if (error) return <div>Error loading bookings...</div>;

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">My Reservations</h1>

      {myBookings?.length === 0 ? (
        <p className="text-gray-500">You have no upcoming bookings.</p>
      ) : (
        <div className="space-y-4">
          {myBookings?.map((booking) => (
            <div
              key={booking.id}
              className="p-4 border rounded-lg flex justify-between items-center"
            >
              <div>
                <p className="font-bold text-lg">
                  Table {booking.tables?.table_number}
                </p>
                <p className="text-sm text-gray-600">
                  {new Date(booking.booking_date).toLocaleDateString()} at{" "}
                  {booking.start_time}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    booking.status === "confirmed"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {booking.status?.toUpperCase()}
                </span>

                {booking.status === "confirmed" && (
                  <CancelButton bookingId={booking.id} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
