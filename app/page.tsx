import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="lg:flex items-center gap-12">
            <div className="lg:w-1/2 text-center lg:text-left">
              <span className="inline-block py-1 px-3 rounded-full bg-orange-50 text-orange-600 text-sm font-bold mb-6">
                Now taking weekend reservations
              </span>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 leading-tight mb-6">
                Where every meal <br />
                <span className="text-orange-600 italic">tells a story.</span>
              </h1>
              <p className="text-lg text-gray-600 mb-10 max-w-xl mx-auto lg:mx-0">
                Experience the finest artisan coffee and locally sourced brunch
                in a cozy atmosphere designed for connection and comfort.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/booking"
                  className="bg-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-orange-700 transition-all shadow-xl shadow-orange-200"
                >
                  Reserve Your Table
                </Link>
              </div>
            </div>

            <div className="lg:w-1/2 mt-16 lg:mt-0 relative">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1000"
                  alt="Cozy Cafe Interior"
                  className="w-full h-[500px] object-cover"
                />
              </div>
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-orange-100 rounded-full blur-3xl -z-10 opacity-50"></div>
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-50 rounded-full blur-3xl -z-10 opacity-50"></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
