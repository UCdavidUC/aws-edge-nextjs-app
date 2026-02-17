import './globals.css'

export const metadata = {
  title: 'Renewable Energy Solutions',
  description: 'Leading the way in sustainable energy',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
