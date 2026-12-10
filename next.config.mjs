/** @type {import('next').NextConfig} */
const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig = {
  // 静的サイトとして out/ へ出力する（GitHub Pages 等での公開用）
  output: 'export',
  basePath: isGitHubPages ? '/1210M14R10' : '',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
