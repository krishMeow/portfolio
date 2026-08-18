import "./globals.css";
import siteConfig from "@/lib/siteConfig";

export const metadata = {
  title: `${siteConfig.heroName} — ${siteConfig.role}`,
  description: `${siteConfig.heroName} — Full Stack Developer with 5+ years of experience in React, React Native, Node.js, REST APIs, MongoDB, and Redux Toolkit.`,
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#06060a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
