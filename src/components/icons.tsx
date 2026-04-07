import { SVGProps } from "react";

/**
 * Modern, minimal logo for CityZen Reporter.
 * Concept: City + Shield representing trust, safety, and urban infrastructure.
 * Design: Minimal skyline (3 buildings) centered inside a professional shield.
 */
export const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {/* The Shield Outline - representing safety and governance */}
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    
    {/* Minimal Skyline centered inside - 3 geometric buildings representing urban infrastructure */}
    <rect x="7.5" y="14" width="2.5" height="4" rx="0.5" fill="currentColor" stroke="none" />
    <rect x="10.5" y="10" width="3" height="8" rx="0.5" fill="currentColor" stroke="none" />
    <rect x="14" y="13" width="2.5" height="5" rx="0.5" fill="currentColor" stroke="none" />
  </svg>
);

/**
 * Logo with text version for brand consistency.
 */
export const LogoWithText = ({ className }: { className?: string }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <Logo className="w-8 h-8 text-primary" />
    <span className="text-xl font-bold tracking-tight">CityZen Reporter</span>
  </div>
);

export const GoogleIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <title>Google</title>
    <path
      fill="currentColor"
      d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.36 1.67-4.66 1.67-3.86 0-6.99-3.14-6.99-7s3.13-7 6.99-7c2.08 0 3.47.78 4.53 1.73l2.74-2.74C18.67 1.97 15.99 1 12.48 1 7.03 1 3 5.03 3 9.5s4.03 8.5 9.48 8.5c2.93 0 5.25-.95 6.92-2.63 1.75-1.75 2.33-4.25 2.33-6.33 0-.5-.04-1-.12-1.48H12.48z"
    />
  </svg>
);
