/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@aragon/ui", "@aragon/lib"],
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
