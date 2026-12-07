export function Logo108({ light, width = 150 }: { light?: boolean; width?: number }) {
  return (
    <svg viewBox="0 0 230 92" width={width} role="img" aria-label="AAMBU 108">
      <path d="M2 52h38l8-18 14 46 14-62 12 34h22" fill="none" stroke="#E5192D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="104" y="32" fontFamily="Arial,Helvetica,sans-serif" fontWeight="800" fontSize="26" letterSpacing="1" fill={light ? "#fff" : "#0B5563"}>AAMBU</text>
      <text x="100" y="86" fontFamily="Arial,Helvetica,sans-serif" fontWeight="900" fontSize="60" fill="#E5192D">108</text>
    </svg>
  );
}
