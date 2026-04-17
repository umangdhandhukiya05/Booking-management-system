"use client";
import Link from "next/link";
import { Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState<Boolean | null>(null);
  const supabase = createClient();
  const router = useRouter();

  async function userCheck() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setIsLoggedIn(user !== null);
  }
  userCheck();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logout successfully");
    setIsLoggedIn(false);
    router.push("/login");
  };

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-orange-600 font-bold text-xl"
        >
          <Utensils size={24} />
          <span>BookingTable./</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
          <Link
            href="/booking"
            className="hover:text-orange-600 transition-colors"
          >
            Book a Table
          </Link>
          <Link
            href="/my-bookings"
            className="hover:text-orange-600 transition-colors"
          >
            My Reservations
          </Link>
        </div>

        {isLoggedIn ? (
          <button
            onClick={() => handleLogout()}
            className="bg-gray-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-orange-600 transition-all shadow-md"
          >
            Logout
          </button>
        ) : (
          <button
            onClick={() => router.push("/login")}
            className="bg-gray-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-orange-600 transition-all shadow-md"
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
