const rawBackendUrl = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:8080'
).trim();

const backendUrl = rawBackendUrl
  .replace(/\/+$/, '')
  .replace(/\/api(?:\/v1)?$/i, '');

const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
