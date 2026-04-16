"use client";

import { useState } from "react";
import { cancelBooking } from "@/app/actions/booking"; // Path to your action
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function CancelButton({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onCancel = async () => {
    if (!confirm("Are you sure?")) return;

    setLoading(true);
    const toastId = toast.loading("Processing cancellation...");
    try {
      await cancelBooking(bookingId);
      toast.success("Reservation cancelled successfully", { id: toastId });
      router.refresh(); // This updates the list on the screen
    } catch (err: any) {
      toast.error(err.message, {
        id: toastId,
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={onCancel}
      disabled={loading}
      className="text-red-600 text-sm hover:underline disabled:text-gray-400"
    >
      {loading ? "Cancelling..." : "Cancel Reservation"}
    </button>
  );
}
