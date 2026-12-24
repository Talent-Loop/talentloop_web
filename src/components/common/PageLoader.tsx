
import { motion } from "framer-motion";

export default function PageLoader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[9999] flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-white"
    >
      {/* Subtle brand glow */}
      <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-[#1E5A85]/[0.06] blur-3xl" />

      <div className="relative flex flex-col items-center">
        {/* Animated infinity logo */}
        <div className="relative flex h-20 w-28 items-center justify-center">
          <motion.div
            animate={{
              scale: [1, 1.06, 1],
              opacity: [0.08, 0.16, 0.08],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute h-16 w-16 rounded-full bg-[#1E5A85] blur-2xl"
          />

          <motion.svg
            viewBox="0 0 100 60"
            className="relative w-24"
            fill="none"
          >
            <motion.path
              d="M50 30 C38 12 25 8 15 20 C2 36 20 52 33 42 C40 37 45 29 50 30 C55 29 60 37 67 42 C80 52 98 36 85 20 C75 8 62 12 50 30"
              stroke="#17324D"
              strokeWidth="5"
              strokeLinecap="round"
              animate={{
                pathLength: [0.3, 1, 0.3],
                opacity: [0.55, 1, 0.55],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            <motion.path
              d="M50 30 C55 29 60 37 67 42 C80 52 98 36 85 20 C75 8 62 12 50 30"
              stroke="#1E5A85"
              strokeWidth="5"
              strokeLinecap="round"
              animate={{
                pathLength: [0.2, 1, 0.2],
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.15,
              }}
            />
          </motion.svg>
        </div>

        {/* Brand name */}
        <motion.h2
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="mt-2 text-lg font-bold tracking-[0.22em] text-[#17324D]"
        >
          CRAFFTIKLOOP
        </motion.h2>

        <p className="mt-2 text-xs font-medium tracking-wide text-[#17324D]/50">
          Bringing skills and opportunities together
        </p>

        {/* Brand loading bar */}
        <div className="mt-7 h-[3px] w-28 overflow-hidden rounded-full bg-[#17324D]/10">
          <motion.div
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 1.3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-full w-1/2 rounded-full bg-[#1E5A85]"
          />
        </div>

        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#17324D]/35">
          Loading
        </p>
      </div>
    </motion.div>
  );
}
