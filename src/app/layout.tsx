import type { Metadata } from 'next';
import { Noto_Sans_Thai } from 'next/font/google';
import './globals.css';

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ระบบบริหารจัดการกำลังพล | สถานีตำรวจภูธรกระทุ่มแบน',
  description: 'KrathumBaen Police Station Management System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className={`${notoSansThai.className} bg-slate-100 text-slate-800 antialiased`}>
        {children}
      </body>
    </html>
  );
}