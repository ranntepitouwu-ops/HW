import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M16 4L9 17H23L16 4Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <path
                d="M12.5 11.5H19.5M10.8 14.5H21.2M16 4V17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
            />
            <path
                d="M11 20C11 23.3137 13.2386 26 16 26C18.7614 26 21 23.3137 21 20H11Z"
                fill="currentColor"
            />
        </svg>
    );
}
