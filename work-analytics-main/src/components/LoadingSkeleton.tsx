import { motion } from 'motion/react';

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      {[1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border border-[#2a2a3e] p-4 rounded-2xl"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gray-700/50 animate-pulse" />
          </div>
          <div className="h-8 bg-gray-700/50 rounded-lg mb-2 animate-pulse w-16" />
          <div className="h-4 bg-gray-700/50 rounded-lg animate-pulse w-24" />
        </motion.div>
      ))}
    </div>
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border border-[#2a2a3e] p-4 rounded-2xl"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="h-5 bg-gray-700/50 rounded-lg animate-pulse w-40" />
            <div className="h-6 bg-gray-700/50 rounded-lg animate-pulse w-16" />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gray-700/50 animate-pulse" />
              <div className="h-4 bg-gray-700/50 rounded-lg animate-pulse w-24" />
            </div>
            <div className="h-4 bg-gray-700/50 rounded-lg animate-pulse w-20" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border border-[#2a2a3e] p-6 rounded-2xl"
    >
      <div className="h-6 bg-gray-700/50 rounded-lg mb-4 animate-pulse w-32" />
      <div className="h-48 bg-gray-700/50 rounded-lg animate-pulse" />
    </motion.div>
  );
}
