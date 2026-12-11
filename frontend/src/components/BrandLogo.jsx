const BrandLogo = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Navin BuildX Logo"
  >
    <rect
      x="1.5"
      y="1.5"
      width="33"
      height="33"
      rx="10"
      fill="url(#navinBg)"
      stroke="url(#navinBorder)"
      strokeWidth="1.5"
    />
    <path
      d="M11.5 25.5V10.5H14.6L21.4 20.1V10.5H24.5V25.5H21.4L14.6 15.9V25.5H11.5Z"
      fill="url(#navinLetter)"
    />
    <circle cx="26.5" cy="9.5" r="2" fill="#2563eb" />
    <defs>
      <linearGradient id="navinBg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ffffff" />
        <stop offset="1" stopColor="#eff6ff" />
      </linearGradient>
      <linearGradient id="navinBorder" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#bfdbfe" />
        <stop offset="1" stopColor="#c7d2fe" />
      </linearGradient>
      <linearGradient id="navinLetter" x1="11.5" y1="10.5" x2="24.5" y2="25.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0f172a" />
        <stop offset="0.6" stopColor="#2563eb" />
        <stop offset="1" stopColor="#4f46e5" />
      </linearGradient>
    </defs>
  </svg>
);

export default BrandLogo;
