type IconProps = {
    className?: string;
};

export function HomeIcon({ className }: IconProps) {
    return (
        <svg
            className={className}
            width="21"
            height="20"
            viewBox="0 0 21 20"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M0.75 10.034L9.7045 1.07951C10.1438 0.640165 10.8562 0.640165 11.2955 1.0795L20.25 10.034M3 7.78401V17.909C3 18.5303 3.50368 19.034 4.125 19.034H8.25V14.159C8.25 13.5377 8.75368 13.034 9.375 13.034H11.625C12.2463 13.034 12.75 13.5377 12.75 14.159V19.034H16.875C17.4963 19.034 18 18.5303 18 17.909V7.78401M6.75 19.034H15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}