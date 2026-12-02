import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: "Polia · AI social strategist", template: "%s · Polia" },
  description: "Demo Polia: riset tren 24 jam, rencana konten, dan posting ke semua platform dengan approval.",
  robots: { index: false, follow: false },
};

const themeInit = `try{if(localStorage.getItem('polia-theme')==='dark')document.body.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}
