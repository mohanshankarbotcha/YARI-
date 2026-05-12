'use client'

import { motion } from 'framer-motion'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'
import { Typewriter } from '@/components/typewriter'
import { ScrollReveal } from '@/components/scroll-reveal'

const features = [
  {
    icon: '📄',
    title: 'Answer Scripts',
    desc: 'Access comprehensive answer scripts and exam solutions for all subjects.',
  },
  {
    icon: '📋',
    title: 'Notice Board',
    desc: 'Stay updated with real-time announcements and important updates.',
  },
  {
    icon: '🕐',
    title: 'Time Table',
    desc: 'View and manage your weekly class schedules efficiently.',
  },
  {
    icon: '🎓',
    title: 'CRT',
    desc: 'Prepare for campus placements with curated training materials.',
  },
]

function AboutContent() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-pink/10 to-transparent" />
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-6 font-[family-name:var(--font-poppins)]"
          >
            <Typewriter text="About YARI" speed={65} />
          </motion.h1>
        </div>
      </section>

      {/* What is YARI Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-white mb-6 font-[family-name:var(--font-poppins)]">
              What is YARI?
            </h2>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              YARI (Your Academic Resource Interface) is a comprehensive
              educational platform designed to empower students with easy access
              to academic resources, examination materials, and campus updates.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Our mission is to bridge the gap between students and educational
              resources by providing a centralized, user-friendly platform that
              makes learning more accessible and efficient for everyone.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.2}>
            <div className="relative flex items-center justify-center">
              <span
                className="text-[120px] md:text-[180px] font-bold text-transparent select-none"
                style={{
                  WebkitTextStroke: '2px rgba(233, 30, 140, 0.3)',
                }}
                aria-hidden="true"
              >
                YARI
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-surface/50">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-white text-center mb-4 font-[family-name:var(--font-poppins)]">
              What We Offer
            </h2>
            <div className="w-16 h-1 bg-pink mx-auto mb-12 rounded" />
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <ScrollReveal key={feature.title} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y: -6 }}
                  className="glass-card p-6 rounded-xl text-center h-full"
                >
                  <div className="text-5xl mb-4">{feature.icon}</div>
                  <h3 className="text-lg font-semibold text-white mb-2 font-[family-name:var(--font-poppins)]">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Creator Section */}
      <section className="py-20 px-4">
        <div className="max-w-xl mx-auto">
          <ScrollReveal>
            <motion.div
              whileHover={{ rotateY: 5, rotateX: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="glass-card p-8 rounded-xl text-center"
            >
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink to-pink-dim flex items-center justify-center text-white text-2xl font-bold">
                A
              </div>
              <h3 className="text-xl font-bold text-white mb-1 font-[family-name:var(--font-poppins)]">
                Aditya
              </h3>
              <span className="badge mb-4 inline-block">Founder & Developer</span>
              <p className="text-muted-foreground text-sm">
                Built with 💜 for students.
              </p>
            </motion.div>
          </ScrollReveal>
        </div>
      </section>
    </>
  )
}

export default function AboutPage() {
  return (
    <Providers>
      <PublicLayout>
        <AboutContent />
      </PublicLayout>
    </Providers>
  )
}
