import type { ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });

export default function SecretSantaLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`secret-santa flex-1 ${inter.variable} ${fraunces.variable}`}>
      <div className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,32px)] py-[clamp(24px,5vw,40px)]">
        {children}
      </div>
    </div>
  );
}
