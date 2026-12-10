import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export const metadata: Metadata = {
  title: '1210M14R10 - 手のひとふりで、隣の PC へ。',
  description:
    'Web カメラのハンドジェスチャーで、写真やファイルを隣の PC へ解放して送る Windows ユーティリティ。エンドツーエンド暗号化 (E2EE) と信頼済み PC の自動リンクに対応。Bluetooth と Wi-Fi Direct だけで完結し、待機電力は 0.02 W。',
  openGraph: {
    type: 'website',
    title: '1210M14R10 for Windows',
    description: '掴んで、溜めて、解放。ケーブルもルーターも要らない近接 P2P 転送。待機 0.02 W。',
    images: [
      {
        url: 'https://seisuma2-sketch.github.io/1210M14R10/assets/icon-1024.png',
      },
    ],
  },
  icons: {
    icon: [
      { url: 'assets/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: 'assets/favicon-64.png', sizes: '64x64', type: 'image/png' },
    ],
    apple: 'assets/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
