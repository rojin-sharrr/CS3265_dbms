import './globals.css'

export const metadata = {
  title: 'Hotel Management System',
  description: 'Manage hotels, rooms, customers, bookings, and payments',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

