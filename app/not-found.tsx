'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiHome } from 'react-icons/fi'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'

function NotFoundContent() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-8xl md:text-9xl font-bold text-pink mb-4 font-[family-name:var(--font-poppins)]">
          404
        </h1>
        <h2 className="text-2xl md:text-3xl font-semibold text-white mb-4 font-[family-name:var(--font-poppins)]">
          Page Not Found
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          The page you are looking for does not exist or has been moved to a
          different location.
        </p>
        <Link href="/" className="btn-primary inline-flex items-center gap-2">
          <FiHome className="w-4 h-4" />
          Back to Home
        </Link>
      </motion.div>
    </div>
  )
}

export default function NotFound() {
  return (
    <Providers>
      <PublicLayout>
        <NotFoundContent />
      </PublicLayout>
    </Providers>
  )
}
