
import { motion } from "framer-motion";
import { LoaderCircle } from "lucide-react";

export default function PageLoader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F8FAFC]"
    >
      <div className="relative flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear",
          }}
        >
          <LoaderCircle
            size={58}
            strokeWidth={2.5}
            className="text-[#10344A]"
          />
        </motion.div>

        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{
            repeat: Infinity,
            duration: 1.2,
          }}
          className="absolute h-3 w-3 rounded-full bg-[#F59E0B]"
        />
      </div>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-6 text-xl font-bold tracking-wide text-[#10344A]"
      >
        TalentLoop
      </motion.h2>

      <p className="mt-2 text-sm text-gray-500">
        Loading, please wait...
      </p>

      <div className="mt-5 h-1 w-36 overflow-hidden rounded-full bg-gray-200">
        <motion.div
          animate={{ x: ["-100%", "250%"] }}
          transition={{
            repeat: Infinity,
            duration: 1.4,
            ease: "easeInOut",
          }}
          className="h-full w-1/2 rounded-full bg-[#10344A]"
        />
      </div>
    </motion.div>
  );
}
