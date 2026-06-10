import { motion } from "framer-motion";

interface AudioWaveformProps {
  data: number[];
  isPlaying?: boolean;
  isRecording?: boolean;
  height?: number;
  barWidth?: number;
  color?: string;
}

export default function AudioWaveform({
  data,
  isPlaying = false,
  isRecording = false,
  height = 80,
  barWidth = 4,
  color = "#F59E0B",
}: AudioWaveformProps) {
  const displayData = data.length > 0 ? data : Array(40).fill(0.1);

  return (
    <div className="flex items-center justify-center gap-1" style={{ height }}>
      {displayData.map((value, index) => (
        <motion.div
          key={index}
          className="rounded-full"
          initial={{ scaleY: 0.1 }}
          animate={{
            scaleY: isPlaying || isRecording ? Math.max(0.1, value) : Math.max(0.1, value),
            opacity: isRecording ? [0.6, 1, 0.6] : 1,
          }}
          transition={{
            duration: 0.15,
            delay: index * 0.01,
            repeat: isRecording ? Infinity : 0,
            repeatType: "reverse",
          }}
          style={{
            width: barWidth,
            height: "100%",
            backgroundColor: color,
            transformOrigin: "center",
            boxShadow: `0 0 8px ${color}`,
            minHeight: 4,
          }}
        />
      ))}
    </div>
  );
}
