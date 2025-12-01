'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: '🏠 Home' },
    { href: '/hotels', label: '🏨 Hotels' },
    { href: '/rooms', label: '🛏️ Rooms' },
    { href: '/customers', label: '👥 Customers' },
    { href: '/bookings', label: '📅 Bookings' },
    { href: '/payments', label: '💳 Payments' },
    { href: '/reports', label: '📊 Reports' },
  ];

  return (
    <nav className="nav">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`nav-link ${pathname === link.href ? 'active' : ''}`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

