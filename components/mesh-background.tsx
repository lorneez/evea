/**
 * Stripe-inspired animated mesh: slow-drifting burgundy / dusty-rose /
 * blush blobs over warm ivory. Clearly alive, always readable.
 * Pure CSS animation; disabled under prefers-reduced-motion.
 */
export default function MeshBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* ivory base wash */}
      <div className="absolute inset-0 bg-[radial-gradient(140%_100%_at_50%_0%,#fbf7f2_0%,#f6f1ec_55%,#f1e6dd_100%)]" />
      <div
        className="mesh-blob mesh-blob-a left-[-12%] top-[-18%] h-[48vmax] w-[48vmax] bg-[#7b1e3a] opacity-20"
      />
      <div
        className="mesh-blob mesh-blob-b right-[-16%] top-[6%] h-[42vmax] w-[42vmax] bg-[#d59aae] opacity-30"
      />
      <div
        className="mesh-blob mesh-blob-c bottom-[-24%] left-[22%] h-[46vmax] w-[46vmax] bg-[#f4dde4] opacity-50"
      />
      <div
        className="mesh-blob mesh-blob-b left-[42%] top-[38%] h-[24vmax] w-[24vmax] bg-[#a83258] opacity-10"
      />
      {/* soft light veil so text stays crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,rgba(246,241,236,0.72)_0%,rgba(246,241,236,0.25)_70%)]" />
    </div>
  );
}
