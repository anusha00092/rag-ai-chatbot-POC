const VeloceeLogoIcon = ({
  className = "w-8 h-8",
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) => (
  <svg
    viewBox="0 0 40 40"
    className={`${className} ${animated ? "animate-logo-spin" : ""}`}
    fill="none"
  >
    {/* Atom-like orbits */}
    <ellipse
      cx="20" cy="20" rx="16" ry="7"
      stroke="hsl(var(--chat-logo-1))"
      strokeWidth="1.8"
      transform="rotate(-30 20 20)"
      opacity="0.9"
      className={animated ? "animate-logo-orbit-1" : ""}
    />
    <ellipse
      cx="20" cy="20" rx="16" ry="7"
      stroke="hsl(var(--chat-logo-2))"
      strokeWidth="1.8"
      transform="rotate(30 20 20)"
      opacity="0.9"
      className={animated ? "animate-logo-orbit-2" : ""}
    />
    <ellipse
      cx="20" cy="20" rx="16" ry="7"
      stroke="hsl(var(--chat-logo-3))"
      strokeWidth="1.8"
      transform="rotate(90 20 20)"
      opacity="0.9"
      className={animated ? "animate-logo-orbit-3" : ""}
    />
    {/* Center dot */}
    <circle
      cx="20" cy="20" r="2.5"
      fill="hsl(var(--chat-logo-4))"
      className={animated ? "animate-logo-core" : ""}
    />
  </svg>
);

export default VeloceeLogoIcon;
