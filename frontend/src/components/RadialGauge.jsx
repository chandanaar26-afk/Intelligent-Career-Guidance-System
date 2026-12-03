function RadialGauge({
  value = 0,
  size = 80,
  strokeWidth = 7,
  label = "",
  sublabel = "",
  color = null,
  showPercent = true,
}) {
  const numericValue = Math.min(Math.max(Number(value) || 0, 0), 100);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (numericValue / 100) * circumference;

  // Determine color if not explicitly provided
  const resolveColor = () => {
    if (color) return color;
    if (numericValue >= 80) return "#10b981"; // Emerald
    if (numericValue >= 60) return "#4f46e5"; // Indigo
    if (numericValue >= 40) return "#f59e0b"; // Amber
    return "#64748b"; // Slate
  };

  const activeColor = resolveColor();

  return (
    <div
      className="radial-gauge d-inline-flex flex-column align-items-center justify-content-center"
      style={{ width: size, minWidth: size }}
    >
      <div className="position-relative d-inline-flex align-items-center justify-content-center">
        <svg
          width={size}
          height={size}
          style={{ transform: "rotate(-90deg)" }}
        >
          {/* Background circle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Active progress ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: "stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        </svg>

        {/* Center label */}
        <div className="position-absolute text-center d-flex flex-column align-items-center justify-content-center">
          <span
            className="fw-bold text-dark lh-1"
            style={{ fontSize: size <= 64 ? "12px" : size <= 90 ? "16px" : "22px" }}
          >
            {numericValue}
            {showPercent && <span style={{ fontSize: "0.65em" }}>%</span>}
          </span>
          {sublabel && (
            <span
              className="text-muted fw-semibold text-uppercase"
              style={{ fontSize: "9px", marginTop: "2px", letterSpacing: "0.5px" }}
            >
              {sublabel}
            </span>
          )}
        </div>
      </div>

      {label && (
        <span
          className="small text-muted fw-semibold text-center mt-1"
          style={{ fontSize: "11px" }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

export default RadialGauge;
