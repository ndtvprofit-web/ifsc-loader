/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/banking/ifsc-code-:bankName',
        destination: '/banking/ifsc-code/:bankName',
      },
    ];
  },
};

module.exports = nextConfig;
