"use client";

import Image from "next/image";
import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
// import ThreeModelViewer from "./components/ThreeModelViewer";
import { useAuth } from "@/contexts/AuthContext";

gsap.registerPlugin(ScrollTrigger);

/** Where the virtual tour is streamed. Both are optional: see `tourAddress` below and the README. */
const TOUR_URL = process.env.NEXT_PUBLIC_TOUR_URL;
const DEMO_URL = process.env.NEXT_PUBLIC_DEMO_URL;
const LOCAL_TOUR_URL = "http://localhost:7805";
const LOCAL_DEMO_URL = "http://localhost:7806";

export default function Home() {
  const { user, login, logout, isAuthenticated } = useAuth();
  const [signInPulse, setSignInPulse] = useState(false);
  const pulseTimeoutRef = useRef<number | null>(null);

  const handleNavClick = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };
  const containerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const houseRef = useRef<HTMLDivElement>(null);
  const cloudRightRef = useRef<HTMLImageElement>(null);
  const cloudLeftRef = useRef<HTMLImageElement>(null);
  const logoMaskRef = useRef<HTMLDivElement>(null);

  /**
   * The virtual tour is streamed by Unreal Engine from one computer, so it is only reachable where
   * an address for it is known: the one set in the environment, or failing that localhost when this
   * site itself runs on that computer. Anywhere else the buttons lead to the demo video instead.
   */
  const tourAddress = (kind: "tour" | "demo"): string | null => {
    const set = kind === "tour" ? TOUR_URL : DEMO_URL;
    if (set) return set;
    const onTourComputer = ["localhost", "127.0.0.1"].includes(
      window.location.hostname,
    );
    if (!onTourComputer) return null;
    return kind === "tour" ? LOCAL_TOUR_URL : LOCAL_DEMO_URL;
  };

  const openTour =
    (kind: "tour" | "demo", newTab: boolean) => (e: React.MouseEvent) => {
      e.preventDefault();
      const address = tourAddress(kind);
      if (!address) {
        document
          .getElementById("demo-video-target")
          ?.scrollIntoView({ behavior: "smooth" });
      } else if (newTab) {
        window.open(address, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = address;
      }
    };

  // New section refs
  const nextSectionRef = useRef<HTMLDivElement>(null);
  const fillTextRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const arrowsRef = useRef<HTMLDivElement>(null);
  const fillHeadingRef = useRef<HTMLSpanElement>(null);

  // Timeline section refs
  const timelineWrapperRef = useRef<HTMLDivElement>(null);
  const timelinePanelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Cleanup any outstanding pulse timer when the component unmounts
    return () => {
      if (pulseTimeoutRef.current) {
        window.clearTimeout(pulseTimeoutRef.current);
        pulseTimeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
      duration: 5.0, // Extremely slow gliding stop
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      // normalizeWheel: true, // Normalizes wheel inputs to prevent ultra-fast scrolling
      wheelMultiplier: 0.08, // Drastically restricts max scroll distance per tick for very slow downward movement
      touchMultiplier: 0.3, // Drastically reduces scroll speed for touch devices
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Existing scroll handler
    const handleScroll = () => {
      const scrollY = window.scrollY;

      if (navRef.current) {
        // Trigger a single sliding animation based on scroll threshold
        const navY = scrollY > 50 ? -120 : 0; // Moves completely out of view at once

        gsap.to(navRef.current, {
          y: navY,
          duration: 0.6, // Longer duration for a polished exit/entry
          ease: "power3.out", // Stronger easing for a confident slide
        });
      }

      if (heroRef.current) {
        // Heading starts disappearing immediately as scroll starts
        // Decreased divisor to 200 so it fades out faster
        const opacity = Math.max(0, 1 - scrollY / 200);
        gsap.to(heroRef.current, {
          opacity: opacity,
          y: scrollY * 0.3, // Continuous slight parallax effect
          duration: 0.4,
          ease: "power1.out",
        });
      }

      if (houseRef.current && logoMaskRef.current) {
        // Break scroll into two phases for the house:
        // Phase 1 (0 to 300px): House moves up
        // Phase 2 (300px+): House disappears and text mask fades in over it
        const houseY = -scrollY * 0.2;
        const houseOpacity = Math.max(0, 1 - Math.max(0, scrollY - 200) / 600); // Fades out after 200px

        gsap.to(houseRef.current, {
          y: houseY,
          opacity: houseOpacity, // house disappears
          duration: 0.4,
          ease: "power1.out",
        });

        // The text mask slowly appears, then fades out as you scroll deeper!
        let maskOpacity = Math.min(1, Math.max(0, scrollY - 200) / 400);
        if (scrollY > 900) {
          maskOpacity = Math.max(0, 1 - (scrollY - 900) / 400); // Fades out between 900px and 1300px
        }

        const scale = 1.5 - Math.min(1, Math.max(0, scrollY - 200) / 400) * 0.5; // Starts larger and shrinks slightly as it forms to 1x scale

        gsap.to(logoMaskRef.current, {
          y: Math.min(scrollY, 1200), // stop pinning after 1200px so it naturally scrolls away with the page
          opacity: maskOpacity,
          scale: scale,
          duration: 0.4,
          ease: "power1.out",
        });
      }

      if (cloudRightRef.current) {
        // Fade out and move the right cloud slightly as you scroll
        const opacity = Math.max(0, 1 - scrollY / 600);
        gsap.to(cloudRightRef.current, {
          opacity: opacity,
          x: scrollY * 0.1, // Move it further right
          y: -scrollY * 0.1, // Parallax move up
          duration: 0.4,
          ease: "power1.out",
        });
      }

      if (cloudLeftRef.current) {
        // Fade out and move the left cloud slightly as you scroll
        const opacity = Math.max(0, 1 - scrollY / 600);
        gsap.to(cloudLeftRef.current, {
          opacity: opacity,
          x: -scrollY * 0.1, // Move it further left
          y: -scrollY * 0.1, // Parallax move up
          duration: 0.4,
          ease: "power1.out",
        });
      }
    };
    window.addEventListener("scroll", handleScroll);

    // ScrollTrigger Animation for the text fill
    if (fillTextRef.current) {
      gsap.to(fillTextRef.current, {
        backgroundPosition: "0% 0", // Moves background to fill the text
        ease: "none",
        scrollTrigger: {
          trigger: nextSectionRef.current,
          start: "top center", // Animation starts when section touches the center of the viewport
          end: "bottom bottom",
          scrub: 2, // Smoothly link animation to scrollbar
        },
      });
    }

    // ScrollTrigger Animation for the heading fill
    if (fillHeadingRef.current) {
      gsap.to(fillHeadingRef.current, {
        backgroundPosition: "0% 0", // Moves background to fill the text
        ease: "none",
        scrollTrigger: {
          trigger: fillHeadingRef.current,
          start: "top 80%", // Animates when it comes into view
          end: "top 40%",
          scrub: 2,
        },
      });
    }

    // ScrollTrigger for the Video sliding in from right
    if (videoRef.current) {
      gsap.fromTo(
        videoRef.current,
        {
          x: "30vw", // Start off-screen to the right
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: videoRef.current,
            start: "top 85%", // Starts animating when video is 85% down the viewport
            end: "top 30%",
            scrub: 2,
          },
        },
      );
    }

    // ScrollTrigger for the Arrows
    if (arrowsRef.current) {
      gsap.fromTo(
        arrowsRef.current.children,
        {
          x: 100, // Slide in from right
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: arrowsRef.current,
            start: "top 90%", // Trigger when arrows reach 90%
            end: "top 40%",
            scrub: 2, // Smooth scrolling animation
          },
        },
      );
    }

    // ScrollTrigger horizontal timeline animation
    if (timelineWrapperRef.current && timelinePanelsRef.current) {
      const panels = gsap.utils.toArray(
        ".timeline-panel",
        timelinePanelsRef.current,
      );

      gsap.to(panels, {
        xPercent: -100 * (panels.length - 1),
        ease: "none",
        scrollTrigger: {
          trigger: timelineWrapperRef.current,
          pin: true,
          scrub: 2,
          snap: 1 / (panels.length - 1),
          // Amount of scrolling it takes to go through the timeline.
          // Increasing the multiplier makes it longer to scroll through.
          end: () =>
            `+=${timelineWrapperRef.current?.offsetWidth || 0} * ${panels.length}`,
        },
      });
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  useGSAP(
    () => {
      // Nav animation
      gsap.from(navRef.current, {
        y: -100,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        delay: 0.2, // slight delay for a smoother intro
      });

      // Hero section animation
      gsap.from(".hero-element", {
        y: 50,
        opacity: 0,
        duration: 1.2,
        stagger: 0.2,
        ease: "power4.out",
        delay: 0.5,
      });

      // House animation
      gsap.from(".house-element", {
        y: "20vh",
        opacity: 0,
        duration: 1.5,
        ease: "power3.out",
        delay: 0.7,
      });

      // Clouds animations
      gsap.from(".cloud-right", {
        x: "30vw",
        opacity: 0,
        duration: 2,
        ease: "power2.out",
        delay: 0.9,
      });

      gsap.from(".cloud-left", {
        x: "-30vw",
        opacity: 0,
        duration: 2,
        ease: "power2.out",
        delay: 0.9,
      });
    },
    { scope: containerRef },
  );

  return (
    <main
      ref={containerRef}
      style={{
        backgroundImage: "url('/back.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
      }}
    >
      <nav
        ref={navRef}
        style={{
          width: "100%",
          padding: "20px 50px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "fixed", // Changed to fixed so it stays visible/hides across the viewport
          top: 0,
          left: 0,
          zIndex: 50,
          fontFamily: "'Times New Roman', serif",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
        >
          <svg
            width="80"
            height="96"
            viewBox="0 0 200 240"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* The 'C' curve */}
            <path
              d="M 130 55 A 60 60 0 1 0 130 145"
              fill="none"
              stroke="#111"
              strokeWidth="20"
              strokeLinecap="square"
            />

            {/* The vertical 'I' or 'l' line inside */}
            <rect x="75" y="55" width="16" height="90" fill="#111" />

            {/* The right-pointing triangle for 'V' pointing inward */}
            <polygon points="100,100 160,50 160,150" fill="#111" />

            {/* The text below */}
            <text
              x="100"
              y="225"
              fontFamily="Arial, sans-serif"
              fontSize="32"
              fontWeight="bold"
              fill="#111"
              textAnchor="middle"
              letterSpacing="1"
            >
              CVL@PIEAS
            </text>
          </svg>
        </div>

        <div
          className="flex items-center gap-10"
          style={{ fontFamily: "var(--font-inter), sans-serif" }}
        >
          {[
            { label: "Houses", id: "houses" },
            { label: "Demo Video", id: "demo-video-target" },
            { label: "About", id: "about" },
            { label: "Virtual Tour", id: "demo-video-target", tour: true },
          ].map((item) => (
            <a
              key={item.label}
              href={`#${item.id}`}
              onClick={
                item.tour ? openTour("tour", true) : handleNavClick(item.id)
              }
              className="group relative cursor-pointer text-[15px] font-medium tracking-wide text-[#333] transition-colors duration-300 hover:text-black"
              style={{ textDecoration: "none" }}
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-black transition-all duration-300 ease-out group-hover:w-full"></span>
            </a>
          ))}
        </div>

        {isAuthenticated ? (
          <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt="Avatar"
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  display: "block",
                }}
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "#444",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  fontWeight: "700",
                }}
              >
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <span style={{ fontSize: "16px", fontWeight: "bold" }}>
              {user?.name || user?.email}
            </span>
            <button
              type="button"
              onClick={logout}
              style={{
                backgroundColor: "#111",
                color: "#fff",
                border: "none",
                padding: "8px 20px",
                fontSize: "14px",
                borderRadius: "30px",
                cursor: "pointer",
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: "500",
              }}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <>
            {/* <button
              type="button"
              onClick={login}
              style={{
                backgroundColor: "#111",
                color: "#fff",
                border: "none",
                padding: "12px 30px",
                fontSize: "15px",
                borderRadius: "30px",
                cursor: "pointer",
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: "500",
                letterSpacing: "0.5px",
                transform: signInPulse ? "scale(1.08)" : "scale(1)",
                transition: "transform 0.16s ease-in-out",
              }}
            >
              Sign In
            </button> */}
            <a
              href="#demo-video-target"
              onClick={openTour("tour", false)}
              style={{
                backgroundColor: "#111",
                color: "#fff",
                border: "none",
                padding: "12px 30px",
                fontSize: "15px",
                borderRadius: "30px",
                cursor: "pointer",
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: "500",
                letterSpacing: "0.5px",
                textDecoration: "none",
                display: "inline-block",
                transform: signInPulse ? "scale(1.08)" : "scale(1)",
                transition: "transform 0.16s ease-in-out",
              }}
            >
              Take Demo
            </a>
          </>
        )}
      </nav>

      <section
        style={{
          width: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "25vh",
          minHeight: "150vh", // Added room to scroll to trigger animations smoothly
        }}
      >
        <div
          ref={heroRef}
          style={{
            textAlign: "center",
            color: "#000",
            fontFamily: "'Times New Roman', serif",
            zIndex: 1, // Lowered zIndex so the house can overlap it
            marginBottom: "5vh",
          }}
        >
          <h1
            className="hero-element"
            style={{
              fontSize: "80px",
              fontWeight: "1000",
              margin: "0 0 -10px 0",
              letterSpacing: "0px",
            }}
          >
            VIRTUAL AGENT FOR REAL ESTATE
          </h1>
          <p
            className="hero-element"
            style={{
              fontSize: "36px",
              margin: "0 0 10px 0",

              fontWeight: "400",
            }}
          >
            Expert agents. Real guidance.{" "}
            <span style={{ color: "#999" }}>
              A clear path to find what's next.
            </span>
          </p>
          <button
            className="hero-element"
            type="button"
            onClick={openTour("demo", true)}
            style={{
              backgroundColor: "#000",
              color: "#fff",
              border: "none",
              padding: "15px 40px",
              fontSize: "16px",
              borderRadius: "30px",
              cursor: "pointer",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              margin: "0 auto",
              transform: signInPulse ? "scale(1.08)" : "scale(1)",
              transition: "transform 0.16s ease-in-out",
            }}
          >
            Take Demo
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>

        <div
          ref={houseRef}
          className="house-element"
          style={{
            backgroundImage: "url('/house.png')",
            backgroundSize: "cover",
            backgroundPosition: "top center",
            backgroundRepeat: "no-repeat",
            width: "100%",
            height: "100vh",
            position: "relative",
            zIndex: 5, // Keep this higher than the hero text (which is 1)
            pointerEvents: "none", // decoration only: it slides over the first screen's button
          }}
        />

        {/* Text mask overlay that behaves like a clipping mask */}
        <div
          ref={logoMaskRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 50, // Raised above the clouds (which are at 10) so it doesn't get washed out!
            opacity: 0, // Starts invisible
          }}
        >
          <div
            style={{
              // Use the house image as the background for the text
              backgroundImage: "url('/house.png')",
              backgroundSize: "100vw 100vh",
              backgroundPosition: "top center",
              backgroundRepeat: "no-repeat",
              backgroundAttachment: "fixed",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter:
                "brightness(1.2) drop-shadow(0px 20px 30px rgba(0,0,0,0.5))", // Drop shadow makes it pop out visually from the background
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              width: "100%",
            }}
          >
            <h2
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: "14vw", // Reduced from 20vw
                fontWeight: 900,
                lineHeight: "0.9",
                margin: 0,
                letterSpacing: "-0.02em",
                WebkitTextStroke: "2px rgba(255,255,255,0.9)", // Thicker outline
              }}
            >
              CVL@PIEAS
            </h2>
            <h3
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: "7vw", // Reduced from 10vw
                fontWeight: 600,
                margin: 0,
                WebkitTextStroke: "2px rgba(255,255,255,0.8)", // Thicker outline
              }}
            >
              Real Estate
            </h3>
          </div>
        </div>

        <img
          ref={cloudRightRef}
          className="cloud-right"
          src="/cloud.png"
          alt="cloud"
          style={{
            height: "auto",
            position: "absolute",
            right: "-50%",
            top: "5%",
            zIndex: 10,
            pointerEvents: "none", // decoration only: clicks go to the button underneath
          }}
        />

        <img
          ref={cloudLeftRef}
          className="cloud-left"
          src="/cloud.png"
          alt="cloud"
          style={{
            height: "auto",
            position: "absolute",
            left: "-50%",
            top: "10%",
            zIndex: 10,
            pointerEvents: "none", // decoration only: clicks go to the button underneath
          }}
        />
      </section>

      {/* New Next Section with Smoke overlapping into it */}
      <section
        id="demo-video"
        ref={nextSectionRef}
        style={{
          width: "100%",
          minHeight: "100vh",
          backgroundColor: "#fff",
          position: "relative",
          zIndex: 100, // Very high zIndex so it rolls completely OVER the hero, text mask, etc.
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "20vh", // Padding so text isn't covered by the smoke overflow
        }}
      >
        <img
          src="/smoke.png"
          alt="smoke overlay"
          style={{
            width: "100%",
            height: "auto",
            position: "absolute",
            top: "-15vw", // Translates the smoke image upwards so it bridges the gap naturally
            left: 0,
            zIndex: 100,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            width: "100%",
            maxWidth: "100vw",
            padding: "0 5vw",
            zIndex: 101,
            position: "relative",
          }}
        >
          {/* Header Text Section */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8vh",
            }}
          >
            <div
              style={{
                width: "30%",
                fontWeight: "bold",
                fontFamily: "Arial, sans-serif",
                fontSize: "16px",
                letterSpacing: "-0.01em",
                paddingTop: "5px",
              }}
            >
              Why CVL@PIEAS
            </div>
            <div
              style={{
                width: "70%",
                fontFamily: "var(--font-instrument-sans), 'Arial', sans-serif",
                fontSize: "3.8vw",
                fontWeight: 500,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              <span style={{ color: "#000" }}>
                Your life's changing. Don't just find a place — find what's
                next.{" "}
              </span>
              <span
                ref={fillTextRef}
                style={{
                  background: "linear-gradient(to right, #000 50%, #aaa 50%)",
                  backgroundSize: "200% 100%",
                  backgroundPosition: "100% 0",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  display: "inline", // required for clip
                }}
              >
                We help you move forward with clarity, confidence, and the right
                agent by your side.
              </span>
            </div>
          </div>

          <div
            id="demo-video-target"
            style={{
              width: "100%",
              position: "relative",
              marginBottom: "10vh",
              overflow: "hidden", // ensures rounded corners clip cleanly if anything overflows
            }}
          >
            <video
              ref={videoRef}
              src="/why-us.mp4"
              poster="/why-us-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              controls
              preload="metadata"
              aria-label="Virtual Agent for Real Estate: a narrated walkthrough of the virtual tour"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                borderRadius: "32px", // Added smooth border radius
              }}
            />
          </div>

          {/* New Arrows Section */}
          <div
            style={{
              marginTop: "15vh",
              textAlign: "center",
              marginBottom: "15vh",
            }}
          >
            <h2
              style={{
                fontSize: "3.5vw",
                fontFamily: "Arial, sans-serif",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                marginBottom: "8vh",
              }}
            >
              This isn't just{" "}
              <span
                ref={fillHeadingRef}
                style={{
                  background: "linear-gradient(to right, #000 50%, #aaa 50%)",
                  backgroundSize: "200% 100%",
                  backgroundPosition: "100% 0",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  display: "inline", // required for clip
                }}
              >
                about real estate.
              </span>
            </h2>

            <div
              ref={arrowsRef}
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "1.5vw",
                width: "85%",
                margin: "0 auto",
                height: "28vw",
                marginBottom: "8vh",
              }}
            >
              {[1, 2, 3, 4].map((num) => (
                <div
                  key={num}
                  className="arrow-element"
                  style={{
                    flex: 1,
                    backgroundImage: `url('/${num}.jpg')`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    clipPath:
                      "polygon(0 0, 60% 0, 100% 50%, 60% 100%, 0 100%, 40% 50%)",
                  }}
                />
              ))}
            </div>

            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: "2vw",
                fontWeight: 500,
                lineHeight: 1.4,
                marginTop: "8vh",
              }}
            >
              <div style={{ color: "#000" }}>
                It's about identity. Progress. Getting unstuck.
              </div>
              <div>
                <span style={{ color: "#000" }}>
                  You're not just looking for a place.{" "}
                </span>
                <span style={{ color: "#aaa" }}>
                  You're looking
                  <br />
                  for alignment. That's what we help you find.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Black Background Section */}
      <section
        id="houses"
        style={{
          width: "100%",
          backgroundColor: "#111",
          color: "#fff",
          padding: "15vh 5vw",
          display: "flex",
          flexDirection: "column",
          fontFamily: "var(--font-instrument-sans), 'Arial', sans-serif",
          position: "relative",
          zIndex: 102,
        }}
      >
        <h2
          style={{
            fontSize: "4vw",
            letterSpacing: "-0.02em",
            fontWeight: 500,
            marginBottom: "5vh",
          }}
        >
          REAL ESTATE HOUSES
        </h2>
      </section>

      {/* Fullscreen Horizontal Scrolling Timeline */}
      <div
        ref={timelineWrapperRef}
        style={{
          width: "100%",
          height: "100vh",
          overflow: "hidden",
          backgroundColor: "#111",
          position: "relative",
          zIndex: 102,
        }}
      >
        <div
          ref={timelinePanelsRef}
          style={{
            display: "flex",
            width: "300vw", // 3 panels = 300vw
            height: "100vh",
          }}
        >
          {[
            {
              num: 1,
              name: "Spacious Split Level 1 Kanal House",
              description:
                "A distinctive 1 Kanal split-level house featuring double-height spaces, multiple living areas, and a staggered floor plan on a 50x90 plot.",
            },
            {
              num: 2,
              name: "Modern And Sleek House Design",
              description:
                "A modern, approx. 11-Marla house featuring a sleek open layout, double-height spaces, and a central patio on a 38x74 plot.",
            },
            {
              num: 3,
              name: "Latest Modern 1 Kanal House",
              description:
                "A contemporary 1 Kanal house design featuring a spacious layout with a basement, ground floor, first floor, and second floor, along with a private lift.",
            },
          ].map(({ num, name, description }) => (
            <div
              key={num}
              className="timeline-panel"
              style={{
                width: "100vw",
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 10vw",
                position: "relative",
              }}
            >
              {/* Left side text/number */}
              <div
                style={{
                  flex: 1,
                  color: "#fff",
                  fontFamily:
                    "var(--font-instrument-sans), 'Arial', sans-serif",
                }}
              >
                <div
                  style={{
                    fontSize: "15vw",
                    fontWeight: "bold",
                    lineHeight: 1,
                  }}
                >
                  {num}
                </div>
                <h3 style={{ fontSize: "2vw", marginTop: "2vh" }}>
                  {name}
                </h3>
                <p
                  style={{
                    fontSize: "1.5vw",
                    color: "#aaa",
                    marginTop: "2vh",
                    maxWidth: "80%",
                  }}
                >
                  {description}
                </p>
              </div>

              {/* Right side Image */}
              <div
                style={{
                  flex: 1,
                  height: "60vh",
                  borderRadius: "20px",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                  overflow: "hidden",
                  backgroundColor: "#222", // Add subtle background color
                }}
              >
                {/* <ThreeModelViewer url={`/House_${num}_opt.glb`} /> */}
                <img
                  src={`/House_${num}.png`}
                  alt={`Feature House ${num}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    borderRadius: "20px",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Section */}
      <footer
        id="about"
        style={{
          width: "100%",
          backgroundColor: "#111",
          color: "#fff",
          padding: "10vh 5vw 5vh 5vw",
          fontFamily: "var(--font-instrument-sans), 'Arial', sans-serif",
          position: "relative",
          zIndex: 102,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "15vh",
          }}
        >
          {/* Left Side */}
          <div style={{ width: "60%" }}>
            <h3
              style={{
                fontSize: "2.5vw",
                fontWeight: 400,
                marginBottom: "3vh",
                letterSpacing: "-0.02em",
              }}
            >
              Subscribe to our Newsletter!
            </h3>
            <div
              style={{
                display: "flex",
                borderBottom: "1px solid #444",
                paddingBottom: "10px",
                marginBottom: "8vh",
              }}
            >
              <input
                type="text"
                placeholder="Enter address"
                style={{
                  backgroundColor: "transparent",
                  border: "none",
                  color: "#fff",
                  width: "100%",
                  outline: "none",
                  fontSize: "1vw",
                  fontFamily: "inherit",
                }}
              />
              <span style={{ fontSize: "1.5vw", cursor: "pointer" }}>→</span>
            </div>

            <div style={{ display: "flex", gap: "2vw" }}>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: "#666",
                    fontSize: "0.9vw",
                    marginBottom: "1vh",
                  }}
                >
                  Head Office
                </div>
                <div style={{ fontSize: "1.1vw", lineHeight: 1.4 }}>
                  Lehtrar Rd, Nilore Pieas,
                  <br />
                  Islamabad
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: "#666",
                    fontSize: "0.9vw",
                    marginBottom: "1vh",
                  }}
                >
                  Email Us
                </div>
                <div style={{ fontSize: "1.1vw" }}>ahsan20ali30@gmail.com</div>
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: "#666",
                    fontSize: "0.9vw",
                    marginBottom: "1vh",
                  }}
                >
                  Call Us
                </div>
                <div style={{ fontSize: "1.1vw" }}>+92 309-5806478</div>
              </div>
            </div>
          </div>

          {/* Right Side */}
          <div
            style={{
              width: "30%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {/* Links */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "2vh",
                fontSize: "1.5vw",
              }}
            >
              <span style={{ cursor: "pointer" }}>Search</span>
              <span style={{ cursor: "pointer" }}>Agents</span>
              <span style={{ cursor: "pointer" }}>Join</span>
              <span style={{ cursor: "pointer" }}>About Us</span>
              <span style={{ cursor: "pointer" }}>Agent Portal</span>
            </div>
            {/* Socials */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "2.5vh",
                fontSize: "1vw",
              }}
            >
              <span style={{ cursor: "pointer" }}>Facebook</span>
              <span style={{ cursor: "pointer" }}>Instagram</span>
              <span style={{ cursor: "pointer" }}>Youtube</span>
              <span style={{ cursor: "pointer" }}>Linkedin</span>
            </div>
          </div>
        </div>

        {/* Large Logo Text */}
        <div style={{ width: "100%", textAlign: "left", marginBottom: "5vh" }}>
          <h1
            style={{
              fontSize: "14vw",
              fontWeight: 900,
              margin: 0,
              lineHeight: 0.8,
              letterSpacing: "-0.02em",
              color: "#fff",
              fontFamily: "Arial, sans-serif",
              whiteSpace: "nowrap",
            }}
          >
            CVL@PIEAS
          </h1>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: "3vh",
            fontSize: "0.85vw",
            color: "#888",
            flexWrap: "wrap",
            gap: "1vh",
          }}
        >
          <div style={{ display: "flex", gap: "1.5vw", flexWrap: "wrap" }}>
            <span style={{ cursor: "pointer" }}>Terms</span>
            <span style={{ cursor: "pointer" }}>Privacy policy</span>

            <span style={{ cursor: "pointer" }}>Press</span>
          </div>
          <div style={{ display: "flex", gap: "2vw" }}>
            <span>CVL@PIEAS Real Estate</span>
            <span>Copyright © 2026</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
