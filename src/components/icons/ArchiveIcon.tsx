type IconProps = {
    className?: string;
};

export function ArchiveIcon({ className }: IconProps) {
    return (
        <svg
            className={className}
            width="21"
            height="18"
            viewBox="0 0 21 18"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M18.75 4.5L18.1246 15.1321C18.0546 16.3214 17.0698 17.25 15.8785 17.25H5.12154C3.93022 17.25 2.94538 16.3214 2.87542 15.1321L2.25 4.5M8.49976 8.25H12.4998M1.875 4.5H19.125C19.7463 4.5 20.25 3.99632 20.25 3.375V1.875C20.25 1.25368 19.7463 0.75 19.125 0.75H1.875C1.25368 0.75 0.75 1.25368 0.75 1.875V3.375C0.75 3.99632 1.25368 4.5 1.875 4.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}