
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import './Landing.css';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import CTA from '../components/CTA';
import Footer from '../components/Footer';
import MascotWalk from '../components/MascotWalk';
import ProgressNav from '../components/ProgressNav';
import Landscape from '../components/Landscape';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.parallax-bg').forEach((el) => {
        gsap.to(el, {
          yPercent: 15,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            scrub: true,
          },
        });
      });

      gsap.utils.toArray('.parallax-fg').forEach((el) => {
        gsap.to(el, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            scrub: true,
          },
        });
      });

      gsap.utils.toArray('.reveal').forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            delay: (i % 3) * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
            },
          }
        );
      });

      gsap.to('#scroll-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
        },
      });
    });

    const mascot = document.querySelector('.mascot-walker');
    const journey = document.querySelector('.journey-container');

    if (!mascot || !journey) {
      return () => ctx.revert();
    }

    let active = true;
    let lastY = window.scrollY;
    let cur = 0;

    const scrollHandler = () => {
      mascot.classList.toggle(
        'walking',
        Math.abs(window.scrollY - lastY) > 2
      );
      lastY = window.scrollY;
    };

    window.addEventListener('scroll', scrollHandler, {
      passive: true,
    });

    const tick = () => {
      if (!active) return;

      const rect = journey.getBoundingClientRect();
      const total = Math.max(1, rect.height);
      const progress = Math.min(
        1,
        Math.max(0, -rect.top / total)
      );

      const target = 6 + progress * 74;

      cur += (target - cur) * 0.18;

      if (Math.abs(target - cur) < 0.03) {
        cur = target;
      }

      mascot.style.left = `${cur}%`;

      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;

      mascot.classList.toggle('walking', dy > 2);

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);

    return () => {
      active = false;
      window.removeEventListener('scroll', scrollHandler);
      ctx.revert();
    };
  }, []);

  return (
    <div className="app">
      <Navbar />

      <div id="scroll-progress-bar" />

      <ProgressNav />
      <Landscape />

      <div className="journey-container">
        <Hero />
        <About />
        <Features />
        <HowItWorks />
        <CTA />
      </div>

      <Footer />
      <MascotWalk />

      <Link
        to="/login"
        className="floating-lapor-btn"
        aria-label="Masuk untuk membuat laporan"
      >
        <span>LAPOR</span>
        <span className="lapor-arrow">↗</span>
      </Link>
    </div>
  );
}
