import { motion } from "motion/react";

export default function BackgroundEffect() {
  return (
    <div id="mesh-background" className="fixed inset-0 -z-50 overflow-hidden bg-[#0a0712] pointer-events-none">
      {/* Ambient gradient layer */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.08),transparent_50%),radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.08),transparent_50%)]" />

      {/* Floating high-fidelity mesh blobs */}
      <motion.div
        animate={{
          x: [0, 60, -40, 0],
          y: [0, -80, 50, 0],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.12)_0%,transparent_70%)] blur-[80px]"
      />

      <motion.div
        animate={{
          x: [0, -70, 40, 0],
          y: [0, 90, -60, 0],
          scale: [1, 0.8, 1.1, 1],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.14)_0%,transparent_70%)] blur-[90px]"
      />

      <motion.div
        animate={{
          x: [0, 40, -30, 0],
          y: [0, 40, 60, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[40%] left-[35%] w-[30vw] h-[30vw] rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.05)_0%,transparent_70%)] blur-[100px]"
      />

      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
    </div>
  );
}
