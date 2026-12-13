export default function TechLogo({ id, className = "h-5 w-5" }) {
    const props = {
        className,
        viewBox: "0 0 24 24",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        "aria-hidden": true,
    };

    switch (id) {
        case "java":
            return (
                <svg {...props}>
                    <path d="M9.5 17.5C7 18.2 11 19.6 15.2 18.7C14.3 18.2 13.7 17.7 13.7 17.7C11.7 18.1 10.6 18 9.5 17.5Z" fill="#EA2D2E" />
                    <path d="M14.7 15.6C12.1 16.2 9.4 16.1 8.1 15.4C6.5 16.2 11.4 17.4 15.8 16.3C15.3 16 14.7 15.6 14.7 15.6Z" fill="#007396" />
                    <path d="M13.2 4C14.6 5.9 12 7.8 10.7 9.4C9.5 10.9 10.1 12.2 11.8 13.3C10.9 11.7 11.4 10.6 12.7 9.1C14.3 7.3 15.3 5.5 13.2 4Z" fill="#EA2D2E" />
                    <path d="M16.5 11.9C17.8 13.1 17 14.9 15.3 15.6C17.5 15.3 19.4 13.7 18.2 12.1C17.7 11.4 16.5 11.9 16.5 11.9Z" fill="#007396" />
                    <path d="M7.5 19.8C10.6 20.6 16.2 20.4 18.2 19C17.4 19.4 12.4 20.1 7.5 19.8Z" fill="#007396" />
                </svg>
            );

        case "typescript":
            return (
                <svg {...props}>
                    <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#3178C6" />
                    <path d="M6.5 12H11.5M9 12V18.5" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
                    <path d="M17.2 13.1C16.7 12.5 15.8 12.2 14.9 12.2C13.6 12.2 12.8 12.9 12.8 13.8C12.8 14.8 13.7 15.2 15.1 15.5C16.5 15.8 17.5 16.2 17.5 17.3C17.5 18.3 16.5 18.9 15 18.9C13.8 18.9 12.9 18.5 12.3 17.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
            );

        case "javascript":
            return (
                <svg {...props}>
                    <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#F7DF1E" />
                    <path d="M11 11.5V16.6C11 18 10.2 18.8 9 18.8C8.1 18.8 7.5 18.4 7.1 17.8" stroke="#111111" strokeWidth="1.9" strokeLinecap="round" />
                    <path d="M17.4 12.6C16.9 12 16 11.7 15.1 11.7C13.9 11.7 13.1 12.3 13.1 13.2C13.1 14.2 14 14.5 15.3 14.9C16.6 15.2 17.6 15.6 17.6 16.7C17.6 17.8 16.6 18.5 15.1 18.5C13.9 18.5 13 18 12.5 17.3" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
            );

        case "python":
            return (
                <svg {...props}>
                    <path d="M11.9 3C8.8 3 9 4.4 9 4.4V6.8H12V7.6H6.8C6.8 7.6 4 7.3 4 11.2C4 15.1 6.4 14.9 6.4 14.9H8.1V12.8C8.1 12.8 8 10.4 10.4 10.4H14C14 10.4 16 10.5 16 8.5V4.8C16 4.8 16.3 3 11.9 3ZM9.8 4.4C10.2 4.4 10.6 4.7 10.6 5.2C10.6 5.6 10.2 6 9.8 6C9.3 6 9 5.6 9 5.2C9 4.7 9.3 4.4 9.8 4.4Z" fill="#3776AB" />
                    <path d="M12.1 21C15.2 21 15 19.6 15 19.6V17.2H12V16.4H17.2C17.2 16.4 20 16.7 20 12.8C20 8.9 17.6 9.1 17.6 9.1H15.9V11.2C15.9 11.2 16 13.6 13.6 13.6H10C10 13.6 8 13.5 8 15.5V19.2C8 19.2 7.7 21 12.1 21ZM14.2 19.6C13.8 19.6 13.4 19.3 13.4 18.8C13.4 18.4 13.8 18 14.2 18C14.7 18 15 18.4 15 18.8C15 19.3 14.7 19.6 14.2 19.6Z" fill="#FFD43B" />
                </svg>
            );

        case "sql":
            return (
                <svg {...props}>
                    <ellipse cx="12" cy="6.2" rx="7.5" ry="2.8" fill="#0084FF" fillOpacity="0.18" stroke="#0084FF" strokeWidth="1.7" />
                    <path d="M4.5 6.2V12C4.5 13.5 7.9 14.8 12 14.8C16.1 14.8 19.5 13.5 19.5 12V6.2" stroke="#0084FF" strokeWidth="1.7" />
                    <path d="M4.5 12V17.8C4.5 19.3 7.9 20.6 12 20.6C16.1 20.6 19.5 19.3 19.5 17.8V12" stroke="#0084FF" strokeWidth="1.7" />
                </svg>
            );

        case "springboot":
            return (
                <svg {...props}>
                    <path d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z" fill="#6DB33F" />
                    <path d="M12 7.5V12M15.4 9.5C16.5 10.8 16.5 13.1 15.2 14.6C13.8 16.2 11.2 16.4 9.5 15.1C7.9 13.8 7.7 11.4 9 9.7" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
            );

        case "nodejs":
            return (
                <svg {...props}>
                    <path d="M12 2.4L20.2 7.1V16.9L12 21.6L3.8 16.9V7.1L12 2.4Z" fill="#339933" />
                    <path d="M9.2 14.6V9.4L14.8 14.6V9.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            );

        case "expressjs":
            return (
                <svg {...props}>
                    <rect x="2.5" y="4" width="19" height="16" rx="4" fill="#111111" />
                    <path d="M6.5 14.5L9.5 9.5M9.5 14.5L6.5 9.5M12.5 12H17.2C17.2 10.4 16.1 9.4 14.8 9.4C13.4 9.4 12.3 10.5 12.3 12C12.3 13.6 13.4 14.7 14.9 14.7C15.9 14.7 16.6 14.3 17.1 13.7" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            );

        case "restapi":
            return (
                <svg {...props}>
                    <circle cx="6" cy="12" r="2.5" stroke="#0084FF" strokeWidth="1.8" />
                    <circle cx="18" cy="7" r="2.5" stroke="#0084FF" strokeWidth="1.8" />
                    <circle cx="18" cy="17" r="2.5" stroke="#0084FF" strokeWidth="1.8" />
                    <path d="M8.3 11L15.6 7.9M8.3 13L15.6 16.1" stroke="#0084FF" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
            );

        case "react":
            return (
                <svg {...props}>
                    <circle cx="12" cy="12" r="2" fill="#0EA5E9" />
                    <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#0EA5E9" strokeWidth="1.5" />
                    <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" stroke="#0EA5E9" strokeWidth="1.5" />
                    <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" stroke="#0EA5E9" strokeWidth="1.5" />
                </svg>
            );

        case "nextjs":
            return (
                <svg {...props}>
                    <circle cx="12" cy="12" r="9.5" fill="#111111" />
                    <path d="M8.8 15.8V8.4L16.3 18.2M15.2 8.4V13" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            );

        case "tailwindcss":
            return (
                <svg {...props}>
                    <path d="M12 6C9.3 6 7.7 7.3 7 10C8 8.7 9.2 8.2 10.5 8.5C11.3 8.7 11.8 9.2 12.4 9.8C13.4 10.8 14.5 12 17 12C19.7 12 21.3 10.7 22 8C21 9.3 19.8 9.8 18.5 9.5C17.7 9.3 17.2 8.8 16.6 8.2C15.6 7.2 14.5 6 12 6ZM7 12C4.3 12 2.7 13.3 2 16C3 14.7 4.2 14.2 5.5 14.5C6.3 14.7 6.8 15.2 7.4 15.8C8.4 16.8 9.5 18 12 18C14.7 18 16.3 16.7 17 14C16 15.3 14.8 15.8 13.5 15.5C12.7 15.3 12.2 14.8 11.6 14.2C10.6 13.2 9.5 12 7 12Z" fill="#06B6D4" />
                </svg>
            );

        case "html":
            return (
                <svg {...props}>
                    <path d="M4 3H20L18.5 18.5L12 21L5.5 18.5L4 3Z" fill="#E34F26" />
                    <path d="M8.2 7.5H15.8L15.5 9.8H10.5L10.7 12H15.3L14.9 16.2L12 17.1L9.1 16.2L8.9 14H11.1L11.2 15L12 15.3L12.8 15L13 13.6H8.7L8.2 7.5Z" fill="#FFFFFF" />
                </svg>
            );

        case "css":
            return (
                <svg {...props}>
                    <path d="M4 3H20L18.5 18.5L12 21L5.5 18.5L4 3Z" fill="#1572B6" />
                    <path d="M8.2 7.5H15.8L15.4 11.2H11.5L11.7 12.9H15.2L14.8 16.4L12 17.3L9.2 16.4L9 14.2H11.1L11.2 15L12 15.3L12.8 15L13 14.3H9.3L8.2 7.5Z" fill="#FFFFFF" />
                </svg>
            );

        case "postgresql":
            return (
                <svg {...props}>
                    <path d="M12 3.5C8.5 3.5 5.5 6 5.5 9.8C5.5 13.2 7.7 15.6 10 16.2V19.2C10 20 10.6 20.5 11.4 20.5C12.2 20.5 12.8 20 12.8 19.2V16.6C14.1 16.5 15.5 15.8 16.5 14.5C17.8 12.8 18.5 11.3 18.5 9.8C18.5 6 15.5 3.5 12 3.5Z" fill="#336791" />
                    <circle cx="10.2" cy="9.2" r="1.1" fill="#FFFFFF" />
                    <circle cx="14.2" cy="9.2" r="1.1" fill="#FFFFFF" />
                </svg>
            );

        case "mongodb":
            return (
                <svg {...props}>
                    <path d="M12 2.5C12 2.5 7 7.8 7 13C7 16.7 9.3 19.4 11.5 20.3V22H12.5V20.3C14.7 19.4 17 16.7 17 13C17 7.8 12 2.5 12 2.5Z" fill="#47A248" />
                    <path d="M12 5.2V19.6" stroke="#B7E4B8" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
            );

        case "supabase":
            return (
                <svg {...props}>
                    <path d="M13.2 20.7C12.6 21.4 11.5 21 11.5 20.1V13.4H5.7C4.7 13.4 4.1 12.3 4.8 11.5L11.6 3.3C12.2 2.6 13.3 3 13.3 3.9V10.6H19.1C20.1 10.6 20.7 11.7 20 12.5L13.2 20.7Z" fill="#3ECF8E" />
                </svg>
            );

        case "aws":
            return (
                <svg {...props}>
                    <path d="M6.2 14.5C9.5 17.1 14.6 17.3 18.5 14.7" stroke="#FF9900" strokeWidth="2.1" strokeLinecap="round" />
                    <path d="M17.2 13.8L19.4 14.2L18.7 16.4" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5.5 11.2L7 6.5L8.5 11.2M6 9.8H8M10.2 6.5L11.2 11.2L12.3 7.8L13.4 11.2L14.4 6.5M18.4 7.3C18 6.8 17.3 6.6 16.6 6.6C15.8 6.6 15.2 7 15.2 7.7C15.2 8.4 15.9 8.7 16.9 9C17.8 9.2 18.5 9.5 18.5 10.2C18.5 10.9 17.8 11.4 16.8 11.4C15.9 11.4 15.3 11.1 14.9 10.6" stroke="#232F3E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            );

        case "docker":
            return (
                <svg {...props}>
                    <rect x="6" y="8.5" width="2.6" height="2.4" fill="#2496ED" />
                    <rect x="9.3" y="8.5" width="2.6" height="2.4" fill="#2496ED" />
                    <rect x="12.6" y="8.5" width="2.6" height="2.4" fill="#2496ED" />
                    <rect x="9.3" y="5.5" width="2.6" height="2.4" fill="#2496ED" />
                    <rect x="12.6" y="5.5" width="2.6" height="2.4" fill="#2496ED" />
                    <path d="M3.5 12.2H18.2C19 10.8 20.3 10.3 21.4 10.7C21.1 12.3 20.1 13.1 19.3 13.4C18.3 16.6 15.3 18.6 10.9 18.6C6.4 18.6 3.5 16 3.5 12.2Z" fill="#2496ED" />
                </svg>
            );

        case "git":
            return (
                <svg {...props}>
                    <rect x="5" y="5" width="14" height="14" rx="2.5" transform="rotate(45 12 12)" fill="#F05032" />
                    <circle cx="12" cy="8.5" r="1.3" fill="#FFFFFF" />
                    <circle cx="12" cy="15.5" r="1.3" fill="#FFFFFF" />
                    <circle cx="15.2" cy="12" r="1.3" fill="#FFFFFF" />
                    <path d="M12 9.8V14.2M12.9 9.4L14.4 11" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
            );

        case "github":
            return (
                <svg {...props}>
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2.5C6.75 2.5 2.5 6.75 2.5 12C2.5 16.2 5.22 19.76 9 21.02C9.47 21.1 9.65 20.81 9.65 20.56V18.92C7 19.5 6.44 17.64 6.44 17.64C6.01 16.54 5.38 16.25 5.38 16.25C4.52 15.66 5.45 15.67 5.45 15.67C6.4 15.74 6.91 16.65 6.91 16.65C7.76 18.1 9.13 17.68 9.68 17.44C9.76 16.82 10.01 16.41 10.28 16.17C8.17 15.93 5.95 15.11 5.95 11.46C5.95 10.42 6.32 9.57 6.93 8.9C6.83 8.66 6.5 7.69 7.02 6.38C7.02 6.38 7.82 6.12 9.64 7.35C10.4 7.14 11.2 7.04 12 7.03C12.8 7.04 13.6 7.14 14.36 7.35C16.18 6.12 16.98 6.38 16.98 6.38C17.5 7.69 17.17 8.66 17.07 8.9C17.68 9.57 18.05 10.42 18.05 11.46C18.05 15.12 15.83 15.93 13.71 16.16C14.05 16.45 14.35 17.03 14.35 17.92V20.56C14.35 20.82 14.52 21.11 15 21.02C18.78 19.76 21.5 16.2 21.5 12C21.5 6.75 17.25 2.5 12 2.5Z"
                        fill="#111111"
                    />
                </svg>
            );

        case "cloudflare":
            return (
                <svg {...props}>
                    <path d="M16.5 16.8H6.2C4.5 16.8 3.2 15.5 3.2 13.8C3.2 12.2 4.4 10.9 5.9 10.8C6.6 8.3 8.9 6.6 11.6 6.6C14.6 6.6 17.1 8.8 17.5 11.7C19.3 11.9 20.8 13.3 20.8 15C20.8 16 19.9 16.8 18.8 16.8H16.5Z" fill="#F38020" />
                </svg>
            );

        default:
            return (
                <svg {...props}>
                    <circle cx="12" cy="12" r="8" stroke="#0084FF" strokeWidth="1.8" />
                </svg>
            );
    }
}
