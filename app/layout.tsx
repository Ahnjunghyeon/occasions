import type { Metadata } from 'next';
import '@fontsource/noto-serif-kr/600.css';
import './globals.css';

export const metadata: Metadata = {
  title: '봉투 앞에서',
  description: '축의금과 부의금 봉투에 이름을 써보는 온라인 연습',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
