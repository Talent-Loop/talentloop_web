
import type { ReactNode } from "react";

interface ChartPanelProps {
  label: string;
  title: string;
  children: ReactNode;
}

const ChartPanel = ({ label, title, children }: ChartPanelProps) => {
  return (
    <div className="h-full min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
          {label}
        </p>

        <h3 className="text-lg font-semibold text-[#24364B]">
          {title}
        </h3>
      </div>

      {children}
    </div>
  );
};

export default ChartPanel;
