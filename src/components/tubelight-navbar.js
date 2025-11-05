"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation"; // We are already using this

export const TubelightNavbar = ({ items, className }) => {
  const pathname = usePathname(); // This gets the current URL (e.g., "/sign-in")
  const [isMobile, setIsMobile] = useState(false);

  // --- THIS IS THE FIX ---
  // We're making the logic smarter to find the active tab
  const getActiveTab = () => {
    if (pathname === "/") {
      return "Home";
    }
    if (pathname.startsWith("/calendar")) {
      return "Calendar";
    }
    // If the URL is /profile OR /sign-in OR /sign-up, highlight "Profile"
    if (pathname.startsWith("/profile") || pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up")) {
      return "Profile";
    }
    return items[0].name; // Default to Home
  };
  const activeTab = getActiveTab();
  // --- END OF FIX ---

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      className={cn(
        "relative w-full flex items-center justify-center py-2",
        "bg-transparent",
        className
      )}
    >
      <div
        className={cn(
          "flex p-1 dark:bg-neutral-800 bg-neutral-200 rounded-full gap-1",
          "border border-transparent dark:border-neutral-700"
        )}
      >
        <AnimatePresence>
          {items.map((item) => (
            <React.Fragment key={item.name}>
              <Link
                href={item.url}
                className={cn(
                  "relative px-4 py-1.5 rounded-full text-sm",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-900",
                  activeTab === item.name
                    ? "text-neutral-800 dark:text-neutral-100"
                    : "hover:text-neutral-600 dark:hover:text-neutral-300"
                )}
                style={{
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                {/* This is the white background pill */}
                {activeTab === item.name && (
                  <motion.div
                    layoutId="tubelight-navbar-active-pill"
                    className="absolute inset-0 bg-white dark:bg-neutral-700 rounded-full"
                    transition={{ type: "spring", duration: 0.5 }}
                  />
                )}
                
                {/* This is the glow */}
                {activeTab === item.name && !isMobile && (
                  <motion.div
                    className={cn(
                      "absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full",
                      "bg-white"
                    )}
                    layoutId="tubelight-navbar-glow"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, filter: "blur(8px)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  />
                )}
                
                <span className="relative z-10 flex items-center gap-1">
                  {item.icon}
                  {item.name}
                </span>
              </Link>
            </React.Fragment>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};