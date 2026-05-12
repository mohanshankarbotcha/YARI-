'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { FaLinkedin, FaXTwitter, FaInstagram, FaEnvelope } from 'react-icons/fa6'

const quickLinks = [
  { href: '/crt', label: 'CRT' },
  { href: '/answer-scripts', label: 'Answer Scripts' },
  { href: '/timetable', label: 'Time Table' },
]

const socialLinks = [
  { icon: FaLinkedin, href: '#', label: 'LinkedIn' },
  { icon: FaXTwitter, href: '#', label: 'X (Twitter)' },
  { icon: FaInstagram, href: '#', label: 'Instagram' },
  { icon: FaEnvelope, href: 'mailto:contact@yari.edu', label: 'Email' },
]

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border-color">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Column */}
          <div>
            <span className="text-2xl font-bold text-white neon-glow font-[family-name:var(--font-poppins)]">
              YARI
            </span>
            <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
              Your Academic Resource Interface - Empowering students with easy
              access to educational resources, exam materials, and campus
              updates.
            </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-white font-semibold mb-4 font-[family-name:var(--font-poppins)]">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-pink transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Column */}
          <div>
            <h3 className="text-white font-semibold mb-4 font-[family-name:var(--font-poppins)]">
              Follow Us
            </h3>
            <div className="flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-full border border-pink flex items-center justify-center text-pink hover:bg-pink hover:text-white transition-colors"
                    aria-label={social.label}
                  >
                    <Icon className="w-4 h-4" />
                  </motion.a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-border-color flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground text-sm">
            &copy; 2026 Yajari. All rights reserved.
          </p>
          <p className="text-muted-foreground text-sm">
            Built by <strong className="text-white">Aditya X AIR-A</strong>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground/60">
          This platform is for educational purposes only. All content is
          provided as-is for student reference.
        </p>
      </div>
    </footer>
  )
}
