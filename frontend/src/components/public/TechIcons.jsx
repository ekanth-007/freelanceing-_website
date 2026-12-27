export function TechIcon({ name, className = "size-8" }) {
  const key = (name || "").toLowerCase();

  if (key.includes("spring")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z" fill="#6DB33F" />
        <path
          d="M18 10.5V17.5M13.6 13.3C11.9 14.5 10.8 16.5 10.8 18.8C10.8 22.7 14 25.8 18 25.8C22 25.8 25.2 22.7 25.2 18.8C25.2 16.5 24.1 14.5 22.4 13.3"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes("hibernate")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M11 6H21L17.5 12.5H7.5L11 6Z" fill="#BCAE79" />
        <path d="M25 30H15L18.5 23.5H28.5L25 30Z" fill="#BCAE79" />
        <path d="M11 6L16 15L11 24L6 15L11 6Z" fill="#59666C" />
        <path d="M25 12L30 21L25 30L20 21L25 12Z" fill="#59666C" />
      </svg>
    );
  }

  if (key.includes("python")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M17.8 6C13.6 6 12 7.8 12 10.2V13.5H18V14.8H9.5C7 14.8 5.5 16.6 5.5 19.6C5.5 22.6 6.8 24.4 9.5 24.4H11.8V21.5C11.8 19.1 13.6 17.2 16.1 17.2H21.8C23.6 17.2 25 15.8 25 14V10.2C25 7.7 22.6 6 17.8 6Z"
          fill="#3776AB"
        />
        <circle cx="15.2" cy="9.8" r="1.2" fill="#FFFFFF" />
        <path
          d="M18.2 30C22.4 30 24 28.2 24 25.8V22.5H18V21.2H26.5C29 21.2 30.5 19.4 30.5 16.4C30.5 13.4 29.2 11.6 26.5 11.6H24.2V14.5C24.2 16.9 22.4 18.8 19.9 18.8H14.2C12.4 18.8 11 20.2 11 22V25.8C11 28.3 13.4 30 18.2 30Z"
          fill="#FFD43B"
        />
        <circle cx="20.8" cy="26.2" r="1.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (key.includes("java") && !key.includes("javascript")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M15.5 23.5C13 24.3 10.8 25.2 12.2 26.2C14.8 27.6 22.8 27.2 24.6 25.4"
          stroke="#5382A1"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M12.5 28.4C15.5 30 22.5 29.8 25.5 28"
          stroke="#5382A1"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M19.2 6.5C21 9.4 16.4 11.2 18.5 14.2C19.8 16.1 18.2 17.8 16.8 19.2"
          stroke="#F89820"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M23 9.5C24.4 12.1 21 13.7 22.2 16.4C23 18 21.5 19.6 20.4 20.8"
          stroke="#E76F00"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M13 21.5H23.2C23.2 21.5 25.8 21.5 25.8 23.3C25.8 24.8 23.4 25.1 22.2 24.8"
          stroke="#5382A1"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes("react")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="2.6" fill="#087EA4" />
        <ellipse cx="18" cy="18" rx="13" ry="5.1" stroke="#087EA4" strokeWidth="1.9" />
        <ellipse
          cx="18"
          cy="18"
          rx="13"
          ry="5.1"
          stroke="#087EA4"
          strokeWidth="1.9"
          transform="rotate(60 18 18)"
        />
        <ellipse
          cx="18"
          cy="18"
          rx="13"
          ry="5.1"
          stroke="#087EA4"
          strokeWidth="1.9"
          transform="rotate(120 18 18)"
        />
      </svg>
    );
  }

  if (key.includes("javascript")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="24" height="24" rx="4" fill="#F7DF1E" />
        <path
          d="M19.8 24.6C20.4 25.5 21.3 26.2 22.8 26.2C24.2 26.2 25.1 25.5 25.1 24.4C25.1 23.2 24.2 22.7 22.5 22C20.3 21 19 19.9 19 17.8C19 15.8 20.6 14.3 23 14.3C24.7 14.3 25.9 14.9 26.7 16.2L24.8 17.4C24.4 16.7 23.8 16.3 23 16.3C22 16.3 21.3 16.9 21.3 17.7C21.3 18.7 22 19.1 23.6 19.8C26 20.8 27.5 21.9 27.5 24.2C27.5 26.7 25.5 28.2 22.7 28.2C20 28.2 18.4 27 17.7 25.5L19.8 24.6Z"
          fill="#111111"
        />
        <path
          d="M14.7 14.5V23.9C14.7 25.5 14 26.2 12.6 26.2C11.7 26.2 11.2 25.8 10.8 25.1L8.9 26.2C9.5 27.4 10.8 28.2 12.7 28.2C15.5 28.2 17.1 26.8 17.1 23.9V14.5H14.7Z"
          fill="#111111"
        />
      </svg>
    );
  }

  if (key.includes("mysql")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M8.5 21.5C11 14 17.5 9.5 24.5 9.5C22.5 12 21.5 14.5 22.5 17C24 20.5 26.5 21.5 28 24.5C25 24.5 22 23 20 20.5C18.5 18.6 18 16.5 16.5 15.5C14.8 14.4 12.2 16 10.8 19.5C10.2 21 9.5 22.5 8.5 21.5Z"
          stroke="#00758F"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <circle cx="15.5" cy="14" r="1.1" fill="#F29111" />
        <text
          x="18"
          y="30.5"
          textAnchor="middle"
          fill="#F29111"
          fontSize="7.2"
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          MySQL
        </text>
      </svg>
    );
  }

  if (key.includes("sql")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <ellipse cx="18" cy="11" rx="9" ry="3.8" fill="#0284C7" />
        <path
          d="M9 11V18C9 20.1 13 21.8 18 21.8C23 21.8 27 20.1 27 18V11"
          stroke="#0284C7"
          strokeWidth="2"
        />
        <path
          d="M9 18V25C9 27.1 13 28.8 18 28.8C23 28.8 27 27.1 27 25V18"
          stroke="#0369A1"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (key.includes("mongo")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M18 5C18 5 11.5 11.8 11.5 19.2C11.5 24.4 14.8 27.8 18 30.8C21.2 27.8 24.5 24.4 24.5 19.2C24.5 11.8 18 5 18 5Z"
          fill="#10AA50"
        />
        <path d="M18 11V29" stroke="#E6F8EC" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes("github")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M18 5C10.8 5 5 10.8 5 18C5 23.7 8.7 28.6 13.9 30.3C14.5 30.4 14.8 30 14.8 29.7C14.8 29.4 14.8 28.5 14.8 27.4C11.2 28.2 10.4 25.9 10.4 25.9C9.8 24.4 9 24 9 24C7.8 23.2 9.1 23.2 9.1 23.2C10.4 23.3 11.1 24.5 11.1 24.5C12.2 26.5 14.1 25.9 14.9 25.6C15 24.8 15.3 24.2 15.7 23.9C12.8 23.6 9.8 22.5 9.8 17.5C9.8 16.1 10.3 14.9 11.1 14C11 13.7 10.5 12.3 11.2 10.5C11.2 10.5 12.3 10.2 14.8 11.8C15.8 11.5 16.9 11.4 18 11.4C19.1 11.4 20.2 11.5 21.2 11.8C23.7 10.2 24.8 10.5 24.8 10.5C25.5 12.3 25 13.7 24.9 14C25.7 14.9 26.2 16.1 26.2 17.5C26.2 22.5 23.2 23.6 20.3 23.9C20.7 24.3 21.1 25 21.1 26.2C21.1 27.9 21.1 29.2 21.1 29.7C21.1 30 21.3 30.4 22 30.3C27.2 28.6 31 23.7 31 18C31 10.8 25.2 5 18 5Z"
          fill="#181717"
        />
      </svg>
    );
  }

  if (key.includes("git")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 4.8L31.2 18L18 31.2L4.8 18L18 4.8Z" fill="#F05032" />
        <circle cx="18" cy="12.8" r="2.2" fill="#FFFFFF" />
        <circle cx="18" cy="23.2" r="2.2" fill="#FFFFFF" />
        <circle cx="23.2" cy="18" r="2.2" fill="#FFFFFF" />
        <path
          d="M15 9.8L22.2 17M18 14.8V21"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes("html")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M8 6H28L26.2 26.5L18 29.5L9.8 26.5L8 6Z" fill="#E34F26" />
        <path
          d="M23.5 11.5H13.2L13.6 16H23.1L22.4 23.2L18 24.5L13.6 23.2L13.3 19.8"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (key.includes("css")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M8 6H28L26.2 26.5L18 29.5L9.8 26.5L8 6Z" fill="#1572B6" />
        <path
          d="M12.5 11.5H23.5L22.8 16H14.5M22.8 16L22.2 23.2L18 24.5L13.8 23.2L13.5 19.8"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (key.includes("api") || key.includes("rest")) {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="6" y="7" width="24" height="9" rx="3" stroke="#0F766E" strokeWidth="2.1" />
        <rect x="6" y="20" width="24" height="9" rx="3" stroke="#2563EB" strokeWidth="2.1" />
        <circle cx="11.5" cy="11.5" r="1.6" fill="#16A34A" />
        <circle cx="11.5" cy="24.5" r="1.6" fill="#2563EB" />
        <path d="M16 11.5H25M16 24.5H25" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="24" height="24" rx="6" fill="#F3F4F6" stroke="#111111" strokeWidth="1.6" />
      <path d="M14 14L10 18L14 22M22 14L26 18L22 22M19.5 12L16.5 24" stroke="#111111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
