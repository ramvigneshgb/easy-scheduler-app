"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const TubelightNavbar = ({
  items,
  className,
  itemClassName,
}) => {
  const pathname = usePathname();

  return (
    <div
        className={cn(
          "relative flex items-center justify-center p-2 bg-transparent rounded-full shadow-lg backdrop-blur-sm",
          className
        )}
      >
      {items.map((item, idx) => {
        // This component expects 'link' (all lowercase).
        const isActive = pathname === item.link;

        return (
          <Link
            key={item.name}
            href={item.link ?? "/"}
            className={cn(
              "relative px-4 py-2 text-sm font-medium transition-colors duration-300",
              itemClassName,
              isActive
                ? "text-white"
                : "text-white/70 hover:text-white"
            )}
            style={{
              zIndex: 10,
            }}
          >
            <AnimatePresence>
              {isActive && (
                <motion.div
                  layoutId="tubelight-nav"
                  className={cn(
                    "absolute inset-0 z-0 rounded-full",
                    "bg-transparent shadow-lg" // <-- Changed from bg-white to bg-transparent
                  )}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {/* This is the "tubelight" glow effect */}
                  <motion.div
                    className={cn(
                      "absolute inset-x-0 -bottom-2 mx-auto h-1 w-1/2 rounded-full",
                      "bg-blue-500" // You can change this color
                    )}
                    initial={{ opacity: 0, filter: "blur(4px)" }}
                    animate={{ opacity: 1, filter: "blur(2px)" }}
                    exit={{ opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <span className="relative z-10 flex items-center gap-1.5">
              {item.icon}
              {item.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
};