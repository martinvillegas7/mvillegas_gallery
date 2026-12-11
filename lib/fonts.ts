import { Inter, Bodoni_Moda } from "next/font/google";

export const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
});
