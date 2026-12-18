import type { ProjectVisual } from "@/data/resume";

/* Screens for the laptop mockups. Each is drawn on a 320×200 canvas and always dark. */

const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

function BankXLScreen() {
  const rows = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* PDF page */}
      <g transform="translate(26 30)">
        <rect width="92" height="124" rx="6" fill="#1b1b1e" stroke="rgba(255,255,255,0.08)" />
        <rect x="10" y="10" width="34" height="6" rx="2" fill="#e8452f" opacity="0.85" />
        <text x="54" y="16" fill="rgba(255,255,255,0.35)" fontSize="6" fontFamily={mono}>
          STATEMENT
        </text>
        {rows.map((r) => (
          <g key={r} transform={`translate(10 ${30 + r * 14})`}>
            <rect width="40" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
            <rect x="50" width="22" height="4" rx="2" fill="rgba(255,255,255,0.1)" />
          </g>
        ))}
        <text x="46" y="140" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="7" fontFamily={mono}>
          .pdf
        </text>
      </g>
      {/* Flow */}
      <g transform="translate(130 92)">
        <path d="M0 0h38" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="3 4" />
        <circle r="3" fill="#ff7a5f">
          <animate attributeName="cx" values="0;38" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <path d="M34 -4l5 4-5 4" stroke="rgba(255,255,255,0.4)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      {/* Spreadsheet */}
      <g transform="translate(180 30)">
        <rect width="116" height="124" rx="6" fill="#121214" stroke="rgba(255,255,255,0.1)" />
        <rect width="116" height="18" rx="6" fill="#10b981" opacity="0.9" />
        <rect y="12" width="116" height="6" fill="#10b981" opacity="0.9" />
        {["DATE", "DETAIL", "AMOUNT"].map((h, i) => (
          <text key={h} x={8 + i * 38} y="12" fill="#052e1f" fontSize="6.5" fontWeight="700" fontFamily={mono}>
            {h}
          </text>
        ))}
        {rows.map((r) => (
          <g key={r} transform={`translate(0 ${24 + r * 16})`}>
            <rect x="6" width="28" height="9" rx="2" fill="rgba(255,255,255,0.08)" />
            <rect x="44" width="32" height="9" rx="2" fill="rgba(255,255,255,0.06)" />
            <rect x="84" width="26" height="9" rx="2" fill={r % 3 === 1 ? "rgba(232,69,47,0.35)" : "rgba(16,185,129,0.28)"} />
          </g>
        ))}
        <rect x="2" y="21" width="112" height="15" rx="3" fill="none" stroke="#34d399" strokeWidth="1.2">
          <animate attributeName="y" values="21;37;53;69;85;101;21" dur="6s" repeatCount="indefinite" />
        </rect>
      </g>
      <text x="238" y="172" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7" fontFamily={mono}>
        .xlsx · .csv · .json
      </text>
    </svg>
  );
}

function StockScreen() {
  const candles = [
    [40, 60, 52, 66],
    [52, 48, 44, 62],
    [48, 70, 46, 74],
    [70, 64, 60, 78],
    [64, 82, 62, 88],
    [82, 76, 72, 90],
    [76, 96, 74, 102],
    [96, 92, 86, 106],
    [92, 112, 90, 118],
  ];
  return (
    <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full" aria-hidden>
      <g transform="translate(22 26)">
        <text fill="rgba(255,255,255,0.45)" fontSize="7" fontFamily={mono} y="6">
          NIFTY · 1D
        </text>
        <text fill="#34d399" fontSize="12" fontWeight="700" fontFamily={mono} y="22">
          +2.41%
        </text>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="0" x2="180" y1={40 + i * 34} y2={40 + i * 34} stroke="rgba(255,255,255,0.05)" />
        ))}
        {candles.map(([o, c, l, h], i) => {
          const up = c > o;
          const y = (v: number) => 150 - v;
          return (
            <g key={i} transform={`translate(${10 + i * 19} 0)`}>
              <line x1="5" x2="5" y1={y(h)} y2={y(l)} stroke={up ? "#34d399" : "#e8452f"} strokeWidth="1.2" />
              <rect x="1" width="8" y={y(Math.max(o, c))} height={Math.max(3, Math.abs(c - o))} rx="1.5" fill={up ? "#34d399" : "#e8452f"} />
            </g>
          );
        })}
      </g>
      {/* Order ticket */}
      <g transform="translate(214 30)">
        <rect width="86" height="132" rx="8" fill="#151517" stroke="rgba(255,255,255,0.08)" />
        <text x="10" y="18" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily={mono}>
          ORDER
        </text>
        <rect x="10" y="26" width="31" height="14" rx="4" fill="#10b981" />
        <rect x="45" y="26" width="31" height="14" rx="4" fill="rgba(255,255,255,0.06)" />
        <text x="25.5" y="36" textAnchor="middle" fill="#04261a" fontSize="7" fontWeight="700" fontFamily={mono}>
          BUY
        </text>
        <text x="60.5" y="36" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily={mono}>
          SELL
        </text>
        {["QTY  25", "AVG  ₹1,482", "CASH ₹62,950"].map((t, i) => (
          <text key={t} x="10" y={60 + i * 16} fill="rgba(255,255,255,0.7)" fontSize="7" fontFamily={mono}>
            {t}
          </text>
        ))}
        <rect x="10" y="106" width="66" height="16" rx="5" fill="#e8452f">
          <animate attributeName="opacity" values="1;0.7;1" dur="2.4s" repeatCount="indefinite" />
        </rect>
        <text x="43" y="117" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="700" fontFamily={mono}>
          PLACE ORDER
        </text>
      </g>
    </svg>
  );
}

function QuillScreen() {
  return (
    <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* Article */}
      <g transform="translate(24 28)">
        <rect width="110" height="70" rx="6" fill="#18181b" stroke="rgba(255,255,255,0.08)" />
        <rect x="10" y="10" width="64" height="6" rx="2" fill="rgba(255,255,255,0.4)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="10" y={24 + i * 10} width={i === 3 ? 56 : 90} height="4" rx="2" fill="rgba(255,255,255,0.14)" />
        ))}
      </g>
      {/* Video */}
      <g transform="translate(24 108)">
        <rect width="110" height="62" rx="6" fill="#18181b" stroke="rgba(255,255,255,0.08)" />
        <rect x="41" y="20" width="28" height="20" rx="6" fill="#e8452f" />
        <path d="M51 25v10l9-5z" fill="#fff" />
        <rect x="10" y="50" width="90" height="3" rx="1.5" fill="rgba(255,255,255,0.1)" />
        <rect x="10" y="50" width="38" height="3" rx="1.5" fill="#e8452f">
          <animate attributeName="width" values="8;90;8" dur="7s" repeatCount="indefinite" />
        </rect>
      </g>
      <path d="M146 100h22" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="3 4" />
      {/* Summary */}
      <g transform="translate(180 40)">
        <rect width="118" height="120" rx="8" fill="#121214" stroke="rgba(232,69,47,0.35)" />
        <text x="10" y="18" fill="#ff8a73" fontSize="7" fontWeight="700" fontFamily={mono}>
          ✦ SUMMARY
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(10 ${32 + i * 17})`}>
            <circle cx="2" cy="2" r="2" fill="#e8452f" />
            <rect x="8" width={i % 2 ? 70 : 90} height="4" rx="2" fill="rgba(255,255,255,0.22)">
              <animate attributeName="opacity" values="0;1" dur="0.6s" begin={`${i * 0.4}s`} fill="freeze" />
            </rect>
          </g>
        ))}
      </g>
    </svg>
  );
}

function MoodScreen() {
  const bars = [
    ["HAPPY", 0.72, "#34d399"],
    ["NEUTRAL", 0.46, "rgba(255,255,255,0.45)"],
    ["SURPRISE", 0.28, "#fbbf24"],
    ["SAD", 0.12, "#60a5fa"],
  ] as const;
  return (
    <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* Face scan */}
      <g transform="translate(40 30)">
        <rect width="120" height="140" rx="8" fill="#141416" stroke="rgba(255,255,255,0.08)" />
        <ellipse cx="60" cy="70" rx="34" ry="44" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
        {[
          [46, 58],
          [74, 58],
          [60, 74],
          [48, 90],
          [60, 94],
          [72, 90],
          [40, 50],
          [80, 50],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.8" fill="#ff7a5f" />
        ))}
        <path d="M48 90q12 8 24 0" fill="none" stroke="rgba(255,122,95,0.6)" strokeWidth="1" />
        <path d="M14 14h14M14 14v14M106 14h-14M106 14v14M14 126h14M14 126v-14M106 126h-14M106 126v-14" stroke="#e8452f" strokeWidth="1.6" />
        <rect x="14" y="20" width="92" height="1.5" fill="#e8452f" opacity="0.7">
          <animate attributeName="y" values="20;120;20" dur="3.2s" repeatCount="indefinite" />
        </rect>
      </g>
      {/* Probabilities */}
      <g transform="translate(184 46)">
        <text fill="rgba(255,255,255,0.45)" fontSize="7" fontFamily={mono}>
          FER-2013 · CNN
        </text>
        {bars.map(([label, v, color], i) => (
          <g key={label} transform={`translate(0 ${18 + i * 24})`}>
            <text fill="rgba(255,255,255,0.65)" fontSize="6.5" fontFamily={mono}>
              {label}
            </text>
            <rect y="5" width="104" height="6" rx="3" fill="rgba(255,255,255,0.06)" />
            <rect y="5" width={104 * v} height="6" rx="3" fill={color} />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function ProjectScreen({ visual }: { visual: ProjectVisual }) {
  if (visual === "bankxl") return <BankXLScreen />;
  if (visual === "stock") return <StockScreen />;
  if (visual === "quill") return <QuillScreen />;
  return <MoodScreen />;
}
