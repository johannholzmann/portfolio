"use client";

import { useTheme } from "next-themes"
import Image from 'next/image'
import { useHasHydrated } from "@/lib/use-has-hydrated";

export default function Logo({ height, width }: { height: number, width: number }) {
    const { theme } = useTheme();
    const lightLogo = !useHasHydrated() || theme === "light";
    const logoWidth = width ? width : 72;
    const logoHeight = height ? height : 16;

    return (
        <span>
            <Image src={lightLogo ? "/logo_dark.png" : "/logo_light.png"} alt="Vercel Logo" width={logoWidth} height={logoHeight} />
        </span>
    )
}