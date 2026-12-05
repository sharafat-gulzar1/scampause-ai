export default function ScamPauseLogo({ className = "w-10 h-10" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3.5L6.5 8.8V18.8C6.5 27.2 12.2 34.4 20 36.8C27.8 34.4 33.5 27.2 33.5 18.8V8.8L20 3.5Z"
        fill="#0F1F3D"
        stroke="#3B82F6"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M20 6.8L9.5 11V18.8C9.5 25.4 14 31.1 20 33.3C26 31.1 30.5 25.4 30.5 18.8V11L20 6.8Z"
        fill="#162B54"
      />
      <rect x="15.2" y="14.2" width="3.4" height="11.6" rx="1.4" fill="#38BDF8" />
      <rect x="21.4" y="14.2" width="3.4" height="11.6" rx="1.4" fill="#38BDF8" />
      <circle cx="31.5" cy="8.5" r="3.5" fill="#10B981" stroke="#060D1F" strokeWidth="1.5" />
    </svg>
  );
}

