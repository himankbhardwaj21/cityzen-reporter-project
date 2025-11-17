import { SVGProps } from "react";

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
    <path d="M8.3 10s.6-2.9 2.7-5.3C13.8 2.3 16 2 16 2" />
    <path d="M16 8h2a2 2 0 0 1 2 2v2" />
    <path d="M2 16a2 2 0 0 0 2 2h2" />
    <path d="M22 16a2 2 0 0 1-2-2v-2" />
    <path d="M16 22h-2a2 2 0 0 1-2-2v-2" />
    <path d="M2 8a2 2 0 0 1 2-2h2" />
    <path d="M12.5 7.1c-2.5 1.4-3.5 4.1-3.5 6.9" />
    <path d="M14.5 16.9c-2.5-1.4-3.5-4.1-3.5-6.9" />
  </svg>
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
