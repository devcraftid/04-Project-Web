export function BrandLogo({ className = 'w-10 h-10', dark = false }) {
  const strokeColor = dark ? '#F3EFEA' : '#8C653E';
  const accentColor = '#A67C52';
  const bgColor = dark ? 'rgba(166, 124, 82, 0.16)' : '#F3ECE1';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="22"
        fill={bgColor}
        stroke={accentColor}
        strokeWidth="1.6"
      />
      <path
        d="M12.5 22.5L24 13L35.5 22.5"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 20.5V33.5H32V20.5"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 21.5C24 21.5 20 24.5 20 28C20 30.2 21.8 31.5 24 31.5C26.2 31.5 28 30.2 28 28C28 24.5 24 21.5 24 21.5Z"
        fill={accentColor}
        fillOpacity="0.28"
        stroke={accentColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24 25V31.5"
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
