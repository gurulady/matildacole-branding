import type { Metadata } from 'next'
import { Playfair_Display, Inter } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'BrandSavage Branding Experience | Matilda Cole',
  description: 'An exclusive invitation for women in business. Discover custom human-created branding that showcases the real you. Register for more details about the BrandSavage Branding Experience.',
  keywords: ['branding', 'women in business', 'custom design', 'Matilda Cole', 'BrandSavage', 'professional branding'],
  authors: [{ name: 'Matilda Cole' }],
  creator: 'Matilda Cole',
  metadataBase: new URL('https://matildacole.com'),
  alternates: {
    canonical: '/branding',
  },
  openGraph: {
    title: 'BrandSavage Branding Experience | Matilda Cole',
    description: 'An exclusive invitation for women in business. Discover custom human-created branding that showcases the real you.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BrandSavage Branding Experience | Matilda Cole',
    description: 'An exclusive invitation for women in business. Discover custom human-created branding.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-cream text-ink antialiased">
        {children}
      </body>
    </html>
  )
}
