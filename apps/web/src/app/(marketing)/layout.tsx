import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: 'index, follow',
}

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
