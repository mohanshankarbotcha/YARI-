'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  HiOutlineDocumentText, 
  HiOutlineClipboardList, 
  HiOutlineClock, 
  HiOutlineInformationCircle, 
  HiOutlineUser, 
  HiOutlineAcademicCap 
} from 'react-icons/hi'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'
import { Typewriter } from '@/components/typewriter'
import { ScrollReveal } from '@/components/scroll-reveal'

// Icon wrapper component for consistent styling
function SectionIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-pink/20 to-pink/5 border border-pink/30 flex items-center justify-center text-pink mb-4 transition-all duration-300 group-hover:scale-110 group-hover:border-pink/50 group-hover:shadow-[0_0_20px_rgba(233,30,140,0.3)]">
      {children}
    </div>
  )
}

const sections = [
  {
    icon: <HiOutlineDocumentText className="w-7 h-7" />,
    title: 'Answer Scripts',
    desc: 'Access subject-wise answer scripts and exam solutions',
    href: '/answer-scripts',
  },
  {
    icon: <HiOutlineClipboardList className="w-7 h-7" />,
    title: 'Notice Board',
    desc: 'Latest announcements and important updates',
    href: '/notice-board',
    live: true,
  },
  {
    icon: <HiOutlineClock className="w-7 h-7" />,
    title: 'Time Table',
    desc: 'Check your weekly class schedule',
    href: '/timetable',
  },
  {
    icon: <HiOutlineInformationCircle className="w-7 h-7" />,
    title: 'About Us',
    desc: 'Learn about YARI and our mission',
    href: '/about',
  },
  {
    icon: <HiOutlineUser className="w-7 h-7" />,
    title: 'Profile',
    desc: 'View your student profile and settings',
    href: '/profile',
  },
  {
    icon: <HiOutlineAcademicCap className="w-7 h-7" />,
    title: 'CRT',
    desc: 'Campus Recruitment Training resources',
    href: '/crt',
  },
]

function HeroAnimation() {
  return (
    <div className="relative w-full h-[400px] md:h-[500px] flex items-center justify-center">
      {/* Outer rotating ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
        className="absolute w-[320px] h-[320px] md:w-[400px] md:h-[400px] rounded-full border border-pink/20"
        style={{ willChange: 'transform' }}
      >
        {/* Orbital dots */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-pink rounded-full shadow-[0_0_15px_rgba(233,30,140,0.8)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-pink-light rounded-full shadow-[0_0_10px_rgba(255,110,199,0.6)]" />
      </motion.div>

      {/* Middle rotating ring - reverse */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
        className="absolute w-[240px] h-[240px] md:w-[300px] md:h-[300px] rounded-full border border-pink/30"
        style={{ willChange: 'transform' }}
      >
        <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-pink rounded-full shadow-[0_0_12px_rgba(233,30,140,0.7)]" />
        <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white/80 rounded-full" />
      </motion.div>

      {/* Inner rotating ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
        className="absolute w-[160px] h-[160px] md:w-[200px] md:h-[200px] rounded-full border-2 border-pink/40"
        style={{ willChange: 'transform' }}
      >
        <div className="absolute top-0 right-0 w-2 h-2 bg-pink-light rounded-full shadow-[0_0_8px_rgba(255,110,199,0.8)]" />
      </motion.div>

      {/* Center glowing orb */}
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="absolute w-[100px] h-[100px] md:w-[120px] md:h-[120px] rounded-full bg-gradient-to-br from-pink via-pink-light to-pink"
        style={{ 
          boxShadow: '0 0 60px rgba(233,30,140,0.5), 0 0 100px rgba(233,30,140,0.3), inset 0 0 30px rgba(255,255,255,0.2)',
          willChange: 'transform'
        }}
      />

      {/* Center icon/logo */}
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut', delay: 0.5 }}
        className="absolute flex items-center justify-center"
      >
        <span className="text-4xl md:text-5xl font-bold text-white font-[family-name:var(--font-poppins)]">Y</span>
      </motion.div>

      {/* Floating elements around */}
      <motion.div
        animate={{ y: [-10, 10, -10], x: [-5, 5, -5] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        className="absolute top-[10%] right-[15%] w-12 h-12 rounded-lg bg-gradient-to-br from-pink/20 to-pink/5 border border-pink/30 backdrop-blur-sm flex items-center justify-center"
        style={{ willChange: 'transform' }}
      >
        <HiOutlineDocumentText className="w-6 h-6 text-pink" />
      </motion.div>

      <motion.div
        animate={{ y: [10, -10, 10], x: [5, -5, 5] }}
        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 0.5 }}
        className="absolute bottom-[15%] right-[10%] w-10 h-10 rounded-lg bg-gradient-to-br from-pink/20 to-pink/5 border border-pink/30 backdrop-blur-sm flex items-center justify-center"
        style={{ willChange: 'transform' }}
      >
        <HiOutlineAcademicCap className="w-5 h-5 text-pink" />
      </motion.div>

      <motion.div
        animate={{ y: [-8, 12, -8], x: [3, -3, 3] }}
        transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 1 }}
        className="absolute top-[20%] left-[5%] w-11 h-11 rounded-lg bg-gradient-to-br from-pink/20 to-pink/5 border border-pink/30 backdrop-blur-sm flex items-center justify-center"
        style={{ willChange: 'transform' }}
      >
        <HiOutlineClipboardList className="w-5 h-5 text-pink" />
      </motion.div>

      <motion.div
        animate={{ y: [12, -8, 12], x: [-4, 4, -4] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.3 }}
        className="absolute bottom-[20%] left-[10%] w-9 h-9 rounded-lg bg-gradient-to-br from-pink/20 to-pink/5 border border-pink/30 backdrop-blur-sm flex items-center justify-center"
        style={{ willChange: 'transform' }}
      >
        <HiOutlineClock className="w-4 h-4 text-pink" />
      </motion.div>

      {/* Connecting lines (decorative) */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.3 }}>
        <motion.line
          x1="50%" y1="50%" x2="85%" y2="20%"
          stroke="url(#pinkGradient)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.5 }}
        />
        <motion.line
          x1="50%" y1="50%" x2="90%" y2="75%"
          stroke="url(#pinkGradient)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.7 }}
        />
        <motion.line
          x1="50%" y1="50%" x2="15%" y2="30%"
          stroke="url(#pinkGradient)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.9 }}
        />
        <motion.line
          x1="50%" y1="50%" x2="20%" y2="70%"
          stroke="url(#pinkGradient)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 1.1 }}
        />
        <defs>
          <linearGradient id="pinkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e91e8c" />
            <stop offset="100%" stopColor="#ff6ec7" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Animated Grid Background */}
      <div className="absolute inset-0 hero-grid" />
      
      {/* Scan Line Effect */}
      <div className="scan-line opacity-30" />

      {/* Background Gradient Orbs */}
      <div
        className="gradient-orb gradient-orb-animated w-[400px] h-[400px] top-[5%] left-[5%] opacity-[0.1]"
        style={{ background: 'linear-gradient(135deg, #e91e8c, #ff6ec7, #e91e8c)' }}
      />
      <div
        className="gradient-orb gradient-orb-animated w-[300px] h-[300px] bottom-[10%] left-[30%] opacity-[0.08] stagger-2"
        style={{ background: 'linear-gradient(135deg, #9c1259, #e91e8c)', animationDirection: 'reverse' }}
      />

      {/* Main Content - Split Layout */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
          
          {/* Left Side - Text Content */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6"
            >
              <span className="inline-block px-4 py-2 rounded-full border border-pink/30 bg-pink/5 text-xs md:text-sm uppercase tracking-[3px] text-pink-light border-glow-animated">
                Educational Resource Platform
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 font-[family-name:var(--font-poppins)] leading-tight"
            >
              <span className="text-glow">Welcome to</span>
              <br />
              <span className="bg-gradient-to-r from-pink via-pink-light to-pink bg-clip-text text-transparent">
                <Typewriter text="YARI" speed={80} />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed"
            >
              Your Academic Resource Interface — Smarter Learning Starts Here. Access answer scripts, notices, timetables, and more.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Link 
                href="/answer-scripts" 
                className="btn-primary text-base px-8 py-3.5 relative overflow-hidden group"
              >
                <span className="relative z-10">Explore Resources</span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-light to-pink opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
              <Link 
                href="/about" 
                className="btn-secondary text-base px-8 py-3.5"
              >
                Learn More
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap gap-8 mt-12 justify-center lg:justify-start"
            >
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-white">500+</div>
                <div className="text-sm text-muted-foreground">Resources</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-white">1000+</div>
                <div className="text-sm text-muted-foreground">Students</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-white">24/7</div>
                <div className="text-sm text-muted-foreground">Access</div>
              </div>
            </motion.div>
          </div>

          {/* Right Side - Animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 w-full max-w-lg lg:max-w-none"
          >
            <HeroAnimation />
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-muted-foreground uppercase tracking-widest">Scroll</span>
        <div className="w-6 h-10 rounded-full border-2 border-pink/30 flex justify-center pt-2">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-1.5 h-1.5 bg-pink rounded-full"
          />
        </div>
      </motion.div>
    </section>
  )
}

function SectionsGrid() {
  return (
    <section className="py-20 px-4 relative">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-pink/[0.02] to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <ScrollReveal>
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4 font-[family-name:var(--font-poppins)]">
            Our Sections
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-pink to-pink-light mx-auto mb-12 rounded" />
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section, i) => (
            <ScrollReveal key={section.href} delay={i * 0.05}>
              <div className="group relative glass-card p-6 rounded-xl h-full flex flex-col transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(233,30,140,0.3)]">
                {/* Hover glow effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-pink/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {section.live && (
                  <span className="absolute top-4 right-4 flex items-center gap-2">
                    <span className="live-dot" />
                    <span className="text-xs text-pink">Live</span>
                  </span>
                )}

                <div className="relative z-10">
                  <SectionIcon>
                    {section.icon}
                  </SectionIcon>
                  <h3 className="text-lg font-semibold text-white mb-2 font-[family-name:var(--font-poppins)]">
                    {section.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed flex-grow">
                    {section.desc}
                  </p>
                  <Link
                    href={section.href}
                    className="btn-primary w-full text-center text-sm py-2.5 group-hover:shadow-lg transition-shadow duration-300"
                  >
                    View Section
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <Providers>
      <PublicLayout>
        <HeroSection />
        <SectionsGrid />
      </PublicLayout>
    </Providers>
  )
}
