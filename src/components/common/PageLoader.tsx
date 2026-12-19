
import { motion } from "framer-motion";

export default function PageLoader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[9999] flex min-h-dvh flex-col items-center justify-center bg-white"
    >
      <div className="flex flex-col items-center">
        {/* Minimal infinity loader */}
        <div className="relative flex h-16 w-20 items-center justify-center">
          <motion.svg
            viewBox="0 0 100 60"
            className="w-20"
            fill="none"
          >
            <motion.path
              d="M50 30 C38 12 25 8 15 20 C2 36 20 52 33 42 C40 37 45 29 50 30 C55 29 60 37 67 42 C80 52 98 36 85 20 C75 8 62 12 50 30"
              stroke="#087DCE"
              strokeWidth="5"
              strokeLinecap="round"
              animate={{
                pathLength: [0.25, 1, 0.25],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </motion.svg>
        </div>

        <p className="mt-2 text-xs tracking-wide text-gray-400">
          Bringing skills and opportunities together
        </p>

        {/* Loading indicator */}
        <div className="mt-6 h-[3px] w-24 overflow-hidden rounded-full bg-gray-100">
          <motion.div
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-full w-1/2 rounded-full bg-[#087DCE]"
          />
        </div>
      </div>
    </motion.div>
  );
}
