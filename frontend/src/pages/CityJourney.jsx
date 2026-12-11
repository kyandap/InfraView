import { useRef } from 'react'
import CityIllustration from './CityIllustration.jsx'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from 'motion/react'
import { ArrowDown, MapPin } from 'lucide-react'
import './CityJourney.css'

function CityJourney() {
  const containerRef = useRef(null)

  // Membaca posisi scroll pada area animasi
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  
// Gerakan kamera dasar
const rawScale = useTransform(
  scrollYProgress,
  [0, 0.35, 0.7, 1],
  [1, 1.12, 1.45, 1.85]
)

const rawX = useTransform(
  scrollYProgress,
  [0, 0.35, 0.7, 1],
  ['0%', '-2%', '-6%', '-10%']
)

const rawY = useTransform(
  scrollYProgress,
  [0, 0.35, 0.7, 1],
  ['0%', '-1%', '-4%', '-8%']
)

// Smooth camera menggunakan spring
const cameraScale = useSpring(rawScale, {
  stiffness: 45,
  damping: 25,
  mass: 1.2,
})

const cameraX = useSpring(rawX, {
  stiffness: 45,
  damping: 25,
  mass: 1.2,
})

const cameraY = useSpring(rawY, {
  stiffness: 45,
  damping: 25,
  mass: 1.2,
})


  // Mengatur kemunculan teks
  const heroOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.35],
    [1, 1, 0]
  )

  const secondTextOpacity = useTransform(
    scrollYProgress,
    [0.3, 0.5, 0.7],
    [0, 1, 0]
  )

  const thirdTextOpacity = useTransform(
    scrollYProgress,
    [0.65, 0.85, 1],
    [0, 1, 1]
  )

  return (
    <main className="city-journey" ref={containerRef}>
      <div className="city-sticky">

        {/* CAMERA */}
        <motion.div
          className="city-world"
          style={{
            scale: cameraScale,
            x: cameraX,
            y: cameraY,
          }}
        >
            <CityIllustration />
        
        </motion.div>

        {/* NAVBAR */}
        <nav className="journey-navbar">
          <a href="/" className="journey-logo">
            <span>I</span> InfraView
          </a>

          <span className="journey-location">
            <MapPin size={14} /> ACEH, INDONESIA
          </span>
        </nav>

        {/* SCENE 1 */}
        <motion.div
          className="journey-text scene-one"
          style={{ opacity: heroOpacity }}
        >
          <span className="journey-label">A CITY IN PROGRESS</span>
          <h1>
            Pantau Pembangunan,
            <span> Suarakan Perubahan.</span>
          </h1>
          <p>
            Setiap sudut kota punya cerita.
            Mari lihat bagaimana infrastruktur berkembang
            bersama masyarakat.
          </p>
          <div className="scroll-indicator">
            <ArrowDown size={18} />
            <span>SCROLL TO EXPLORE</span>
          </div>
        </motion.div>

        {/* SCENE 2 */}
        <motion.div
          className="journey-text scene-two"
          style={{ opacity: secondTextOpacity }}
        >
          <span className="journey-label">DEVELOPMENT IN MOTION</span>
          <h2>Pembangunan yang terus bergerak.</h2>
          <p>
            Pantau perkembangan proyek infrastruktur
            dan lihat proses pembangunan di sekitarmu.
          </p>
        </motion.div>

        {/* SCENE 3 */}
        <motion.div
          className="journey-text scene-three"
          style={{ opacity: thirdTextOpacity }}
        >
          <span className="journey-label">YOUR VOICE MATTERS</span>
          <h2>Perubahan dimulai dari kepedulian.</h2>
          <p>
            Temukan masalah fasilitas publik dan
            sampaikan laporan untuk lingkungan yang lebih baik.
          </p>
        </motion.div>

      </div>
    </main>
  )
}

export default CityJourney
