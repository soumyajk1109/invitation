import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { detailCards, storyBeats, wedding, type StoryBeat } from "./wedding.config";
import { beatWeight, clamp } from "./timeline";
import { TempleScene } from "./scene/TempleScene";
import { Couple } from "./scene/Couple";
import { Overlay, ReadableInvitation } from "./ui/Overlay";

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const reduced = usePrefersReducedMotion();
  const [webgl, setWebgl] = useState(canUseWebGL);

  if (reduced || !webgl) return <ReadableInvitation />;
  return <Experience onWebglFail={() => setWebgl(false)} />;
}

function Experience({ onWebglFail }: { onWebglFail: () => void }) {
  const beats = useMemo(() => storyBeats(), []);
  const weights = useMemo(() => beats.map((beat) => beatWeight(beat.kind)), [beats]);
  const cards = useMemo(() => detailCards(), []);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [showNames, setShowNames] = useState(false);
  const [shownDetails, setShownDetails] = useState(0);
  const mobile = useIsMobile();

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: "#reel",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: () => {
        const sections = [...document.querySelectorAll<HTMLElement>("#reel section")];
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const y = window.scrollY;
        let index = 0;
        sections.forEach((section, sectionIndex) => {
          if (y >= section.offsetTop - 2) index = sectionIndex;
        });
        const top = sections[index]?.offsetTop ?? 0;
        const end = index === sections.length - 1 ? max : (sections[index + 1]?.offsetTop ?? max);
        const local = clamp((y - top) / Math.max(1, end - top));
        const before = weights.slice(0, index).reduce((sum, weight) => sum + weight, 0);
        const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
        progress.current = (before + local * (weights[index] ?? 1)) / total;
        const names = index === 1 && local > 0.58;
        const visibleCards =
          index > 3 ? cards.length : index === 3 ? Math.min(cards.length, Math.floor(local * cards.length) + (local > 0.05 ? 1 : 0)) : 0;
        setChapter((current) => (current === index ? current : index));
        setShowNames((current) => (current === names ? current : names));
        setShownDetails((current) => (current === visibleCards ? current : visibleCards));
      },
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "PageDown" && event.key !== "PageUp") return;
      event.preventDefault();
      const direction = event.key === "ArrowUp" || event.key === "PageUp" ? -1 : 1;
      window.scrollBy({ top: direction * window.innerHeight * 0.92, behavior: "smooth" });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      trigger.kill();
      window.removeEventListener("keydown", onKey);
    };
  }, [weights, cards.length]);

  const jumpToDetails = () => {
    const walk = beats.findIndex((beat) => beat.kind === "walk");
    const section = document.querySelectorAll("#reel section")[walk] as HTMLElement | undefined;
    window.scrollTo({ top: section?.offsetTop ?? 0, behavior: "smooth" });
  };

  return (
    <div className="stage">
      <Canvas
        className="world"
        dpr={[1, mobile ? 1.25 : 1.5]}
        camera={{ fov: mobile ? 40 : 34, position: [0, 1.7, 26], near: 0.1, far: 90 }}
        gl={{ antialias: !mobile, powerPreference: "high-performance", alpha: false }}
        onCreated={({ gl }) => {
          gl.setClearColor("#c5d5e6");
          const context = gl.getContext();
          context.canvas.addEventListener("webglcontextlost", (event) => {
            event.preventDefault();
            onWebglFail();
          });
        }}
      >
        <Suspense fallback={null}>
          <TempleScene progress={progress} weights={weights} />
          <Couple progress={progress} weights={weights} />
        </Suspense>
      </Canvas>
      <Overlay beat={beats[chapter] ?? beats[0]} showNames={showNames} shownDetails={shownDetails} onDetails={jumpToDetails} />
      <div id="reel" aria-hidden="true">
        {beats.map((beat) => (
          <section key={beat.id} style={{ height: `${beatWeight(beat.kind) * 100}vh` }} />
        ))}
      </div>
      <ChapterNav beats={beats} chapter={chapter} />
    </div>
  );
}

function ChapterNav({ beats, chapter }: { beats: StoryBeat[]; chapter: number }) {
  return (
    <nav className="chapters" aria-label="Invitation chapters">
      {beats.map((beat, index) => (
        <button
          key={beat.id}
          type="button"
          aria-current={index === chapter}
          aria-label={labelFor(beat)}
          onClick={() => {
            const section = document.querySelectorAll("#reel section")[index] as HTMLElement | undefined;
            window.scrollTo({ top: section?.offsetTop ?? 0, behavior: "smooth" });
          }}
        />
      ))}
    </nav>
  );
}

function labelFor(beat: StoryBeat) {
  if (beat.kind === "meet") return `${wedding.bride} and ${wedding.groom}`;
  if (beat.kind === "invite") return "Blessing";
  if (beat.kind === "walk") return "Inside the temple";
  if (beat.kind === "finale") return "Namaste";
  return beat.kind;
}

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 720px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 720px)");
    const update = () => setMobile(media.matches);
    media.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return mobile;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
