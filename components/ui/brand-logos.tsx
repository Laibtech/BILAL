import type { SVGProps } from "react";

type BrandLogoProps = {
  name: string;
  size?: number;
  className?: string;
};

function SvgBase({
  size = 20,
  className,
  children,
  viewBox = "0 0 24 24",
  ...rest
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function BrandLogo({ name, size = 20, className }: BrandLogoProps) {
  const key = name.toLowerCase();

  if (key.includes("amazon") && !key.includes("seller") && !key.includes("brand")) {
    return (
      <SvgBase size={size} className={className}>
        <path
          d="M5.2 13.8c3.9 2.7 9.1 2.9 13.3.5"
          stroke="#F4F3F0"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M16.5 13.3l2.7.5-.7 2.6"
          stroke="#CBB99A"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.4 10.6c0-1.9 1.3-3.1 2.9-3.1 1.7 0 2.6 1 2.6 2.6v3.1h-1.6v-.8c-.5.6-1.2.9-2 .9-1.1 0-1.9-.7-1.9-1.8 0-1.3 1.1-2 2.9-2.1h1v-.2c0-.7-.4-1.1-1.2-1.1-.6 0-1.1.3-1.3.8l-1.4-.3zm3.9.4h-.8c-.9.1-1.4.4-1.4 1 0 .5.4.8 1 .8.8 0 1.2-.5 1.2-1.3v-.5z"
          fill="#F4F3F0"
        />
      </SvgBase>
    );
  }

  if (key.includes("seller central")) {
    return (
      <SvgBase size={size} className={className}>
        <rect x="3" y="4" width="18" height="16" rx="3" stroke="#CBB99A" strokeWidth="1.6" />
        <path
          d="M6.8 13.2c3.1 2 7.3 2.1 10.4.3"
          stroke="#F4F3F0"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M15.4 12.6l2.1.4-.5 2.1"
          stroke="#CBB99A"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M8 9.2h8" stroke="#A5AAB2" strokeWidth="1.5" strokeLinecap="round" />
      </SvgBase>
    );
  }

  if (key.includes("brand analytics")) {
    return (
      <SvgBase size={size} className={className}>
        <path d="M4 18.5h16" stroke="#A5AAB2" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="5.5" y="11" width="2.8" height="5.5" rx="0.8" fill="#A5AAB2" />
        <rect x="10.6" y="7.5" width="2.8" height="9" rx="0.8" fill="#CBB99A" />
        <rect x="15.7" y="4.5" width="2.8" height="12" rx="0.8" fill="#F4F3F0" />
        <path
          d="M6.5 19.5c3.5 1.6 7.5 1.6 11 0"
          stroke="#CBB99A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </SvgBase>
    );
  }

  if (key.includes("noon")) {
    return (
      <SvgBase size={size} className={className}>
        <circle cx="12" cy="12" r="9" fill="#FEE600" fillOpacity="0.16" stroke="#FEE600" strokeWidth="1.5" />
        <path
          d="M8.5 15.2V9.3h1.6v.9c.4-.6 1.1-1 2-1 1.5 0 2.5 1 2.5 2.7v3.3h-1.6v-3c0-.9-.5-1.5-1.3-1.5s-1.5.6-1.5 1.6v2.9H8.5z"
          fill="#FEE600"
        />
        <circle cx="16.4" cy="9.2" r="1.1" fill="#F4F3F0" />
      </SvgBase>
    );
  }

  if (key.includes("helium")) {
    return (
      <SvgBase size={size} className={className}>
        <path
          d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5z"
          fill="#1D75FF"
          fillOpacity="0.2"
          stroke="#5FA2FF"
          strokeWidth="1.5"
        />
        <path
          d="M7.5 8.5v7M11.3 8.5v7M7.5 12h3.8"
          stroke="#F4F3F0"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M14.2 9.4l1-.8v6.9" stroke="#CBB99A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </SvgBase>
    );
  }

  if (key.includes("jungle scout")) {
    return (
      <SvgBase size={size} className={className}>
        <path
          d="M12 3l8 9-8 9-8-9 8-9z"
          fill="#F58025"
          fillOpacity="0.18"
          stroke="#F58025"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 8.2c-2.6.6-4.5 2.5-5 5.1 2.6-.5 4.5-2.4 5-5.1z"
          fill="#F4F3F0"
        />
      </SvgBase>
    );
  }

  if (key.includes("google sheets")) {
    return (
      <SvgBase size={size} className={className}>
        <path
          d="M6 3h8l5 5v12a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 20V4.5A1.5 1.5 0 016.5 3z"
          fill="#23A566"
          fillOpacity="0.2"
          stroke="#34C27D"
          strokeWidth="1.5"
        />
        <path d="M14 3v5h5" stroke="#34C27D" strokeWidth="1.4" />
        <rect x="7.8" y="11" width="8.4" height="6.5" rx="0.6" stroke="#F4F3F0" strokeWidth="1.3" />
        <path d="M7.8 14.2h8.4M12 11v6.5" stroke="#F4F3F0" strokeWidth="1.2" />
      </SvgBase>
    );
  }

  if (key.includes("canva")) {
    return (
      <SvgBase size={size} className={className}>
        <circle cx="12" cy="12" r="9.5" fill="#00C4CC" fillOpacity="0.2" stroke="#22D3EE" strokeWidth="1.5" />
        <path
          d="M15.4 9.5a3.9 3.9 0 00-3.2-1.6c-2.3 0-4.1 1.8-4.1 4.1 0 2.3 1.7 4 4 4 1.4 0 2.6-.6 3.3-1.6"
          stroke="#F4F3F0"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </SvgBase>
    );
  }

  if (key.includes("jira")) {
    return (
      <SvgBase size={size} className={className}>
        <path
          d="M11.6 3.5l8.4 8.4-4 4-4.4-4.4-4.4 4.4-3.7-3.7 8.1-8.7z"
          fill="#2684FF"
          fillOpacity="0.85"
        />
        <path
          d="M11.6 11.7l4.2 4.2-4.2 4.6-4.2-4.6 4.2-4.2z"
          fill="#80B7FF"
        />
      </SvgBase>
    );
  }

  if (key.includes("postman")) {
    return (
      <SvgBase size={size} className={className}>
        <circle cx="12" cy="12" r="9.2" fill="#FF6C37" fillOpacity="0.2" stroke="#FF6C37" strokeWidth="1.5" />
        <path
          d="M8.5 14.5l6.8-6.2M15.3 8.3l-2.3 5.2-1.8-1.9-2.7.9 6.8-4.2z"
          stroke="#F4F3F0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </SvgBase>
    );
  }

  if (key.includes("cypress")) {
    return (
      <SvgBase size={size} className={className}>
        <circle cx="12" cy="12" r="9.2" fill="#52C49B" fillOpacity="0.16" stroke="#69D3A7" strokeWidth="1.5" />
        <path
          d="M10.8 9.6a2.6 2.6 0 100 4.8M13.5 9.6l1.7 4.4 1.6-4.4M15.2 14l-.9 2.3"
          stroke="#F4F3F0"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </SvgBase>
    );
  }

  if (key.includes("jmeter")) {
    return (
      <SvgBase size={size} className={className}>
        <circle cx="12" cy="12" r="9" stroke="#D45050" strokeWidth="1.5" fill="#D45050" fillOpacity="0.14" />
        <path
          d="M7.5 15.5c2.2-5 5.2-8.2 9-9.5-1.2 3.8-3.8 7-9 9.5z"
          fill="#F4F3F0"
        />
        <path d="M12 12.5l4.2 3.5" stroke="#CBB99A" strokeWidth="1.5" strokeLinecap="round" />
      </SvgBase>
    );
  }

  if (key.includes("katalon")) {
    return (
      <SvgBase size={size} className={className}>
        <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4" fill="#32C48D" fillOpacity="0.18" stroke="#3BD199" strokeWidth="1.4" />
        <path
          d="M8.5 7v10M15.5 7L10 12l5.5 5"
          stroke="#F4F3F0"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </SvgBase>
    );
  }

  if (key.includes("swagger")) {
    return (
      <SvgBase size={size} className={className}>
        <circle cx="12" cy="12" r="9.2" fill="#85EA2D" fillOpacity="0.18" stroke="#85EA2D" strokeWidth="1.5" />
        <path
          d="M9.5 8c-.9 0-1.3.5-1.3 1.4v1.4c0 .7-.4 1.1-1 1.2.6.1 1 .5 1 1.2v1.4c0 .9.4 1.4 1.3 1.4M14.5 8c.9 0 1.3.5 1.3 1.4v1.4c0 .7.4 1.1 1 1.2-.6.1-1 .5-1 1.2v1.4c0 .9-.4 1.4-1.3 1.4"
          stroke="#F4F3F0"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="1" fill="#85EA2D" />
      </SvgBase>
    );
  }

  if (key.includes("mysql")) {
    return (
      <SvgBase size={size} className={className}>
        <ellipse cx="12" cy="7" rx="7" ry="2.6" stroke="#5AA7D6" strokeWidth="1.5" fill="#00758F" fillOpacity="0.2" />
        <path d="M5 7v5c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V7" stroke="#5AA7D6" strokeWidth="1.5" />
        <path d="M5 12v5c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-5" stroke="#E48E00" strokeWidth="1.5" />
      </SvgBase>
    );
  }

  if (key.includes("trello")) {
    return (
      <SvgBase size={size} className={className}>
        <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="3" fill="#0079BF" fillOpacity="0.28" stroke="#389CE0" strokeWidth="1.5" />
        <rect x="6.5" y="6.5" width="4.2" height="10.5" rx="1" fill="#F4F3F0" />
        <rect x="13.3" y="6.5" width="4.2" height="6.8" rx="1" fill="#F4F3F0" />
      </SvgBase>
    );
  }

  if (key.includes("clickup")) {
    return (
      <SvgBase size={size} className={className}>
        <path
          d="M7 10.6L12 6l5 4.6"
          stroke="#F4F3F0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.8 14.5c1.3 2.1 3.1 3.2 5.2 3.2s3.9-1.1 5.2-3.2"
          stroke="#CBB99A"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </SvgBase>
    );
  }

  return (
    <SvgBase size={size} className={className}>
      <rect x="4" y="4" width="16" height="16" rx="3" stroke="#CBB99A" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="3" fill="#F4F3F0" />
    </SvgBase>
  );
}
