import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/ui/motion";
import { ThemeProvider } from "@/components/ui/theme";
import { THEME_SCRIPT } from "@/constants/theme";

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevMentor",
  description:
    "Get your code reviewed by AI and experienced developers, or guide the next generation as a mentor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${monaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <MotionProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
