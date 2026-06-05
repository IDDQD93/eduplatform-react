type IconProps = {
    className?: string;
};

export function MessagesIcon({ className }: IconProps) {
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
                d="M6 6H15M6 9H10.5M0.75 10.5093C0.75 12.1104 1.87341 13.504 3.45746 13.737C4.58596 13.9029 5.72724 14.0296 6.87985 14.1155C7.23004 14.1416 7.55017 14.3253 7.74496 14.6174L10.5 18.75L13.255 14.6175C13.4498 14.3253 13.7699 14.1417 14.1201 14.1156C15.2727 14.0296 16.414 13.903 17.5425 13.7371C19.1266 13.5042 20.25 12.1106 20.25 10.5095V4.49056C20.25 2.88946 19.1266 1.49583 17.5425 1.26293C15.244 0.925013 12.8926 0.75 10.5003 0.75C8.10776 0.75 5.75612 0.925044 3.45747 1.26302C1.87342 1.49593 0.75 2.88956 0.75 4.49064V10.5093Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}