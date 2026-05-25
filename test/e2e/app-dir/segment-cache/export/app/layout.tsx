import Link from 'next/link'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Link href="/foo">Foo</Link>
        {children}
      </body>
    </html>
  )
}
