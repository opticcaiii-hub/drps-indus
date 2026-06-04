import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Indus Hotel – Hyderabad, Pakistan',
  description:
    'Indus Hotel, Thandi Sarak, Hyderabad — premier luxury hospitality. Book rooms, room service, and more.',
  keywords: 'Indus Hotel, Hyderabad hotel, Pakistan hotel, luxury hotel Hyderabad',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Security: prevent clickjacking */}
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        {/* Security: disable MIME sniffing */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        {/* Security: strict referrer */}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body>{children}</body>
    </html>
  );
}
