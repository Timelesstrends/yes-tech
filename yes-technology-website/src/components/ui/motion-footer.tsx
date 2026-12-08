"use client";

import * as React from "react";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, Heart, Mail, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const FOOTER_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.cinematic-footer-wrapper { font-family:'Plus Jakarta Sans',sans-serif; -webkit-font-smoothing:antialiased; }
.footer-aurora { background:radial-gradient(circle at 50% 50%,color-mix(in oklch,var(--primary) 18%,transparent) 0%,color-mix(in oklch,var(--secondary) 12%,transparent) 40%,transparent 72%); }
.footer-bg-grid { background-size:60px 60px; background-image:linear-gradient(to right,color-mix(in oklch,var(--foreground) 4%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in oklch,var(--foreground) 4%,transparent) 1px,transparent 1px); mask-image:linear-gradient(to bottom,transparent,#000 28%,#000 72%,transparent); }
.footer-giant-bg-text { font-size:18vw; line-height:.75; font-weight:900; letter-spacing:-.06em; color:transparent; -webkit-text-stroke:1px color-mix(in oklch,var(--foreground) 7%,transparent); background:linear-gradient(180deg,color-mix(in oklch,var(--foreground) 12%,transparent),transparent 65%); -webkit-background-clip:text; background-clip:text; }
.footer-text-glow { background:linear-gradient(180deg,var(--foreground),color-mix(in oklch,var(--foreground) 38%,transparent)); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.footer-glass-pill { background:linear-gradient(145deg,color-mix(in oklch,var(--foreground) 5%,transparent),color-mix(in oklch,var(--foreground) 1%,transparent)); border:1px solid color-mix(in oklch,var(--foreground) 10%,transparent); box-shadow:0 12px 28px -16px color-mix(in oklch,var(--background) 70%,transparent),inset 0 1px 1px color-mix(in oklch,var(--foreground) 12%,transparent); backdrop-filter:blur(16px); transition:.35s cubic-bezier(.16,1,.3,1); }
.footer-glass-pill:hover { border-color:color-mix(in oklch,var(--foreground) 24%,transparent); transform:translateY(-2px); }
.animate-footer-scroll-marquee { animation:footer-marquee 36s linear infinite; }
.animate-footer-breathe { animation:footer-breathe 8s ease-in-out infinite alternate; }
.animate-footer-heartbeat { animation:footer-heartbeat 2s ease-in-out infinite; }
@keyframes footer-marquee { to { transform:translateX(-50%); } }
@keyframes footer-breathe { from { transform:translate(-50%,-50%) scale(1); opacity:.55;} to { transform:translate(-50%,-50%) scale(1.12); opacity:1;} }
@keyframes footer-heartbeat { 0%,100% { transform:scale(1);} 15% {transform:scale(1.22);} 30% {transform:scale(1);} }
`;

export type MagneticButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    as?: React.ElementType;
  };

const MagneticButton = React.forwardRef<HTMLElement, MagneticButtonProps>(
  ({ className, children, as: Component = "button", ...props }, forwardedRef) => {
    const localRef = useRef<HTMLElement>(null);

    useEffect(() => {
      const element = localRef.current;
      if (!element) return;

      const ctx = gsap.context(() => {
        const move = (event: MouseEvent) => {
          const rect = element.getBoundingClientRect();
          const x = event.clientX - rect.left - rect.width / 2;
          const y = event.clientY - rect.top - rect.height / 2;
          gsap.to(element, { x: x * 0.35, y: y * 0.35, scale: 1.04, rotationX: -y * 0.12, rotationY: x * 0.12, duration: 0.35, ease: "power2.out" });
        };
        const leave = () => gsap.to(element, { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 1, ease: "elastic.out(1,.3)" });
        element.addEventListener("mousemove", move);
        element.addEventListener("mouseleave", leave);
        return () => {
          element.removeEventListener("mousemove", move);
          element.removeEventListener("mouseleave", leave);
        };
      }, element);

      return () => ctx.revert();
    }, []);

    return (
      <Component
        ref={(node: HTMLElement) => {
          localRef.current = node;
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = node;
        }}
        className={cn("cursor-pointer", className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
MagneticButton.displayName = "MagneticButton";

const marqueeItems = ["Skills Development", "Technical Training", "Engineering", "Industry Partnerships", "Practical Experience"];

const Marquee = () => (
  <div className="flex w-max items-center gap-8 px-6 text-xs font-bold uppercase tracking-[0.24em] md:text-sm">
    {marqueeItems.map((item) => (
      <React.Fragment key={item}><span>{item}</span><span className="text-amber-400">✦</span></React.Fragment>
    ))}
  </div>
);

export function CinematicFooter({ pageTitle = "YES Technology & Services" }: { pageTitle?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const giantTextRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(giantTextRef.current, { y: "10vh", scale: 0.82, opacity: 0 }, { y: "0vh", scale: 1, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: wrapperRef.current, start: "top 80%", end: "bottom bottom", scrub: 1 } });
      gsap.fromTo([headingRef.current, linksRef.current], { y: 30, opacity: 0.55 }, { y: 0, opacity: 1, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: wrapperRef.current, start: "top 40%", end: "bottom bottom", scrub: 1 } });
    }, wrapperRef);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: FOOTER_STYLES }} />
      <div ref={wrapperRef} className="relative h-svh w-full" style={{ clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }}>
        <footer className="cinematic-footer-wrapper fixed bottom-0 left-0 flex h-svh w-full flex-col justify-between overflow-hidden bg-[#12414b] text-white">
          <div className="footer-aurora absolute left-1/2 top-1/2 h-[60vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 animate-footer-breathe rounded-full blur-[80px] pointer-events-none" />
          <div className="footer-bg-grid absolute inset-0 pointer-events-none" />
          <div ref={giantTextRef} className="footer-giant-bg-text absolute bottom-[-5vh] left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none select-none">YES</div>

          <div className="absolute left-0 top-10 z-10 w-full -rotate-2 scale-110 overflow-hidden border-y border-white/10 bg-[#12414b]/70 py-4 shadow-2xl backdrop-blur-md">
            <div className="flex animate-footer-scroll-marquee w-max text-white/70"><Marquee /><Marquee /></div>
          </div>

          <div className="relative z-10 mx-auto mt-20 flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6">
            <h2 ref={headingRef} className="footer-text-glow mb-10 text-center text-4xl font-black tracking-tight md:text-7xl">Building your next opportunity.</h2>

            <p className="mb-5 rounded-full border border-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-white/60">Now viewing: {pageTitle}</p>

            <div ref={linksRef} className="flex w-full flex-col items-center gap-5">
              <div className="flex flex-wrap justify-center gap-4">
                <MagneticButton as="a" href="tel:+27118682008" className="footer-glass-pill flex items-center gap-3 rounded-full px-7 py-4 text-sm font-bold md:text-base"><Phone className="h-5 w-5" />011 868 2008</MagneticButton>
                <MagneticButton as="a" href="mailto:info@yestechnology.co.za" className="footer-glass-pill flex items-center gap-3 rounded-full px-7 py-4 text-sm font-bold md:text-base"><Mail className="h-5 w-5" />Email us</MagneticButton>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <MagneticButton as="a" href="#college" className="footer-glass-pill rounded-full px-5 py-3 text-sm text-white/70">College programmes</MagneticButton>
                <MagneticButton as="a" href="#workshop" className="footer-glass-pill rounded-full px-5 py-3 text-sm text-white/70">Automotive workshop</MagneticButton>
                <MagneticButton as="a" href="#engineering" className="footer-glass-pill rounded-full px-5 py-3 text-sm text-white/70">Engineering</MagneticButton>
                <MagneticButton as="a" href="#accreditation" className="footer-glass-pill rounded-full px-5 py-3 text-sm text-white/70">Accreditation</MagneticButton>
                <MagneticButton as="a" href="#gallery" className="footer-glass-pill rounded-full px-5 py-3 text-sm text-white/70">Gallery</MagneticButton>
                <MagneticButton as="a" href="#contact" className="footer-glass-pill rounded-full px-5 py-3 text-sm text-white/70">Contact us</MagneticButton>
              </div>
            </div>
          </div>

          <div className="relative z-20 flex w-full flex-col items-center justify-between gap-5 px-6 pb-7 md:flex-row md:px-12">
            <div className="order-2 text-[10px] font-semibold uppercase tracking-widest text-white/55 md:order-1">© 2026 YES Technology &amp; Services</div>
            <div className="footer-glass-pill order-1 flex items-center gap-2 rounded-full px-5 py-3 md:order-2"><span className="text-[10px] font-bold uppercase tracking-widest text-white/55">Skills • Technology • Industry</span><Heart className="animate-footer-heartbeat h-4 w-4 text-amber-400" /></div>
            <MagneticButton as="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="footer-glass-pill order-3 flex h-12 w-12 items-center justify-center rounded-full"><ArrowUp className="h-5 w-5" /></MagneticButton>
          </div>
        </footer>
      </div>
    </>
  );
}
