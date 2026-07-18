import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { SocketProvider } from "@/context/SocketContext";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ClinicFlow",
  description: "Real-Time Patient Queue Visibility and Communication System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`${inter.className} bg-gray-50 text-gray-900 min-h-screen`}>
        <SocketProvider>
          {children}
        </SocketProvider>
      </body>
    </html>
  );
}
