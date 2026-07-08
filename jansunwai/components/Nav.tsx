"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSession, logout } from "@/lib/auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/submit", label: "File a complaint" },
  { href: "/dashboard", label: "MP dashboard" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(getSession() !== null);
  }, [pathname]);

  function handleLogout() {
    logout();
    setLoggedIn(false);
    router.push("/");
  }

  return (
    <div className="border-b-[1.5px] border-smoky-black bg-floral-white sticky top-0 z-50">
      <div className="max-w-[1180px] mx-auto px-8 py-4 flex justify-between items-center flex-wrap gap-4">
        <Link href="/" className="font-serif font-semibold text-[19px] -tracking-tight">
          Jansunwai
        </Link>
        <nav className="flex gap-1 font-mono text-[12px] uppercase tracking-wide items-center">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-1.5 rounded-sm border ${
                  active
                    ? "bg-smoky-black text-floral-white border-smoky-black"
                    : "border-transparent text-smoky-black hover:border-smoky-black/30"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          {loggedIn ? (
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-sm border border-transparent text-stamp-red hover:border-stamp-red/40"
            >
              Log out
            </button>
          ) : (
            <Link
              href="/login"
              className={`px-3 py-1.5 rounded-sm border ${
                pathname === "/login"
                  ? "bg-smoky-black text-floral-white border-smoky-black"
                  : "border-transparent text-smoky-black hover:border-smoky-black/30"
              }`}
            >
              Admin login
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
