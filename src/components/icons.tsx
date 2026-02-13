import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      {...props}
    >
      <path
        d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm0 192a88 88 0 1 1 88-88a88.1 88.1 0 0 1-88 88Z"
        fill="hsl(var(--primary))"
      />
      <path
        d="M168 92.89a40 40 0 0 0-75.18-18.17l-15.15 15.14a8 8 0 0 0 11.31 11.32l15.15-15.15A40 40 0 0 0 168 92.89Z"
        fill="hsl(var(--accent))"
        opacity={0.8}
      />
      <path
        d="M179.31 140.69a8 8 0 0 0-11.31-11.32l-15.15 15.15a40 40 0 0 0-60.67 52.51 40.23 40.23 0 0 0 4.63 3.66l-15.15 15.15a8 8 0 0 0 11.32 11.31l15.15-15.15a40 40 0 0 0 61.18-56.5Z"
        fill="hsl(var(--primary))"
      />
    </svg>
  );
}
