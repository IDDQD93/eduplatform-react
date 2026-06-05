type IconProps = {
    className?: string;
};

export function AssignmentsIcon({ className }: IconProps) {
    return (
        <svg
            className={className}
            width="20"
            height="19"
            viewBox="0 0 20 19"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M9.75 17.2917C11.3423 15.8666 13.4449 15 15.75 15C16.8019 15 17.8117 15.1805 18.75 15.5121V1.26212C17.8117 0.930463 16.8019 0.75 15.75 0.75C13.4449 0.75 11.3423 1.61656 9.75 3.04168C8.15773 1.61656 6.05506 0.75 3.75 0.75C2.69809 0.75 1.68834 0.930463 0.75 1.26212V15.5121C1.68834 15.1805 2.69809 15 3.75 15C6.05506 15 8.15773 15.8666 9.75 17.2917ZM9.75 3.04168V17.2917"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}