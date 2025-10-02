import './globals.css'

export const metadata = {
  title: 'EPFO Bot',
  description: 'A modern chat application with Google OAuth authentication',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#F5EFE6] min-h-screen">
        {children}
      </body>
    </html>
  )
}
