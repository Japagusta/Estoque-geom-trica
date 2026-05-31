import { useEffect, useRef } from "react";

export function ParallaxBg() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function onMove(e: MouseEvent) {
      const { innerWidth: w, innerHeight: h } = window;
      const x = (e.clientX / w - 0.5) * 2;
      const y = (e.clientY / h - 0.5) * 2;

      el!.querySelectorAll<HTMLElement>("[data-speed]").forEach((layer) => {
        const speed = parseFloat(layer.dataset.speed || "0");
        layer.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });
    }

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden
    >
      {/* Layer 1 — subtle dot grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(20,216,255,0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Layer 2 — large ambient blobs */}
      <div
        data-speed="8"
        className="absolute"
        style={{
          top: "-20%", left: "-10%", width: "60vw", height: "60vw",
          background: "radial-gradient(circle, rgba(20,216,255,0.05) 0%, transparent 70%)",
          borderRadius: "50%",
          transition: "transform 0.3s ease-out",
        }}
      />
      <div
        data-speed="-6"
        className="absolute"
        style={{
          bottom: "-20%", right: "-10%", width: "70vw", height: "70vw",
          background: "radial-gradient(circle, rgba(255,181,71,0.04) 0%, transparent 70%)",
          borderRadius: "50%",
          transition: "transform 0.3s ease-out",
        }}
      />

      {/* Layer 3 — geometric shapes */}
      <div
        data-speed="15"
        className="absolute animate-spin-slow"
        style={{
          top: "15%", right: "10%", width: "120px", height: "120px",
          border: "1px solid rgba(20,216,255,0.08)",
          transform: "rotate(45deg)",
          transition: "transform 0.4s ease-out",
        }}
      />
      <div
        data-speed="-12"
        className="absolute"
        style={{
          bottom: "20%", left: "8%", width: "80px", height: "80px",
          border: "1px solid rgba(255,181,71,0.1)",
          borderRadius: "50%",
          transition: "transform 0.4s ease-out",
        }}
      />
      <div
        data-speed="20"
        className="absolute"
        style={{
          top: "50%", left: "5%", width: "0", height: "0",
          borderLeft: "30px solid transparent",
          borderRight: "30px solid transparent",
          borderBottom: "52px solid rgba(20,216,255,0.05)",
          transition: "transform 0.5s ease-out",
        }}
      />
      <div
        data-speed="-18"
        className="absolute"
        style={{
          top: "25%", right: "20%", width: "0", height: "0",
          borderLeft: "20px solid transparent",
          borderRight: "20px solid transparent",
          borderBottom: "35px solid rgba(255,181,71,0.06)",
          transition: "transform 0.5s ease-out",
        }}
      />

      {/* Layer 4 — tech lines */}
      <svg
        data-speed="5"
        className="absolute"
        style={{ top: "30%", left: "50%", width: "300px", opacity: 0.04, transition: "transform 0.6s ease-out" }}
        viewBox="0 0 300 100"
      >
        <line x1="0" y1="50" x2="300" y2="50" stroke="#14D8FF" strokeWidth="1" />
        <line x1="150" y1="0" x2="150" y2="100" stroke="#14D8FF" strokeWidth="1" />
        <circle cx="150" cy="50" r="20" fill="none" stroke="#14D8FF" strokeWidth="1" />
        <circle cx="150" cy="50" r="40" fill="none" stroke="#14D8FF" strokeWidth="0.5" />
      </svg>

      {/* Layer 5 — corner accents */}
      <div
        className="absolute top-0 left-0"
        style={{
          width: "200px", height: "200px",
          background: "linear-gradient(135deg, rgba(20,216,255,0.06) 0%, transparent 60%)",
        }}
      />
      <div
        className="absolute bottom-0 right-0"
        style={{
          width: "300px", height: "300px",
          background: "linear-gradient(315deg, rgba(255,181,71,0.04) 0%, transparent 60%)",
        }}
      />
    </div>
  );
}
