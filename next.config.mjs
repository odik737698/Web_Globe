/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Bendera (flagcdn) dan lambang negara (mainfacts) diambil dari CDN publik.
    remotePatterns: [
      { protocol: "https", hostname: "flagcdn.com" },
      { protocol: "https", hostname: "mainfacts.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
};

export default nextConfig;
