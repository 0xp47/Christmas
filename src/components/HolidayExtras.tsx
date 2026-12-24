import React from 'react';
import { getThrownGifts } from '../animation/santaFlight';

interface TreeCodeGiftsProps {
  onOpenCardStudio?: () => void;
}

interface GiftBoxSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  boxColor: string;
  boxFill: string;
  ribbonColor: string;
  codeLines: string[];
  tagText: string;
  channelClass: string;
}

const GIFT_BOXES: GiftBoxSpec[] = [
  // Left cluster (x = 84..360, neatly left of trunk at x = 374)
  {
    id: 'gift-l1',
    x: 84,
    y: 1244,
    w: 92,
    h: 86,
    boxColor: '#4BFF4E',
    boxFill: 'rgba(14, 52, 22, 0.42)',
    ribbonColor: '#FFE945',
    codeLines: ['01 10', 'return'],
    tagText: 'fn()',
    channelClass: 'ch-G',
  },
  {
    id: 'gift-l2',
    x: 186,
    y: 1212,
    w: 100,
    h: 118,
    boxColor: '#FF4548',
    boxFill: 'rgba(58, 12, 16, 0.46)',
    ribbonColor: '#FFE945',
    codeLines: ['{ joy }', 'O(1)', '=> 25'],
    tagText: '0x25',
    channelClass: 'ch-R',
  },
  {
    id: 'gift-l3',
    x: 296,
    y: 1256,
    w: 66,
    h: 74,
    boxColor: '#FFE945',
    boxFill: 'rgba(56, 46, 8, 0.44)',
    ribbonColor: '#44B8A8',
    codeLines: ['< />', ';'],
    tagText: '01',
    channelClass: 'ch-Y',
  },
  // Right cluster (x = 720..996, neatly right of trunk at x = 706)
  {
    id: 'gift-r1',
    x: 720,
    y: 1252,
    w: 72,
    h: 78,
    boxColor: '#FFE945',
    boxFill: 'rgba(56, 46, 8, 0.44)',
    ribbonColor: '#FF4548',
    codeLines: ['{ }', '01'],
    tagText: '++',
    channelClass: 'ch-Y',
  },
  {
    id: 'gift-r2',
    x: 802,
    y: 1210,
    w: 104,
    h: 120,
    boxColor: '#4BFF4E',
    boxFill: 'rgba(14, 52, 22, 0.44)',
    ribbonColor: '#FF4548',
    codeLines: ['async', 'await', 'gift()'],
    tagText: '=>',
    channelClass: 'ch-G',
  },
  {
    id: 'gift-r3',
    x: 916,
    y: 1242,
    w: 80,
    h: 88,
    boxColor: '#FF4548',
    boxFill: 'rgba(58, 12, 16, 0.46)',
    ribbonColor: '#FFE945',
    codeLines: ['1010', 'git *'],
    tagText: 'ok',
    channelClass: 'ch-R',
  },
];

/**
 * Static upper-right glowing crescent moon & holiday starlight.
 * Kept on the static base layer so it paints once and never repaints during animation.
 */
export const CrescentMoon: React.FC = React.memo(() => (
  <g transform="translate(952, 26)" opacity={0.86}>
    {/* Soft layered neon halo */}
    <path
      d="M 10 -34 C -14 -30, -28 -8, -22 16 C -16 38, 8 48, 30 38 C 10 40, -6 26, -8 6 C -10 -12, -2 -26, 10 -34 Z"
      fill="none"
      stroke="#FFEC78"
      strokeWidth={9}
      strokeLinejoin="round"
      opacity={0.22}
    />
    <path
      d="M 10 -34 C -14 -30, -28 -8, -22 16 C -16 38, 8 48, 30 38 C 10 40, -6 26, -8 6 C -10 -12, -2 -26, 10 -34 Z"
      fill="rgba(255, 240, 140, 0.22)"
      stroke="#FFF08A"
      strokeWidth={2.6}
      strokeLinejoin="round"
    />
    <g fill="#FFF29C" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
      <text x={-52} y={-14} fontSize={14} opacity={0.78}>
        ✦
      </text>
      <text x={34} y={-22} fontSize={11} opacity={0.64}>
        ✦
      </text>
      <text x={44} y={14} fontSize={12} opacity={0.52}>
        01
      </text>
      <text x={-46} y={38} fontSize={11} opacity={0.5}>
        *
      </text>
    </g>
  </g>
));

/**
 * Hand-drawn neon glowing code-styled Christmas gift boxes arranged beneath
 * the tree on both sides of the white trunk parentheses.
 * Uses layered soft neon strokes instead of CSS drop-shadow filters for crisp, zero-jank rendering.
 */
export const TreeCodeGifts: React.FC<TreeCodeGiftsProps> = React.memo(({ onOpenCardStudio }) => {
  return (
    <g
      id="tree-code-gifts"
      data-testid="tree-code-gifts"
      onClick={onOpenCardStudio}
      className={onOpenCardStudio ? 'cursor-pointer' : undefined}
      role={onOpenCardStudio ? 'button' : undefined}
      aria-label="Code-designed Christmas gifts under the tree"
    >
      <title>Code-designed holiday gifts — click to customize a holiday greeting card</title>

      {/* Subtle snowy ground glow connecting gifts and trunk */}
      <path
        d="M 56 1334 Q 540 1352, 1024 1334"
        fill="none"
        stroke="#44B8A8"
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.14}
      />
      <path
        d="M 56 1334 Q 540 1352, 1024 1334"
        fill="none"
        stroke="#44B8A8"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.42}
      />

      {GIFT_BOXES.map((g) => {
        const cx = g.x + g.w / 2;
        const lidH = 16;
        const ribbonW = 11;
        const bodyTop = g.y + lidH;
        const bodyH = g.h - lidH;

        return (
          <g key={g.id} id={g.id}>
            {/* Soft neon outer halo behind gift body */}
            <rect
              x={g.x}
              y={bodyTop}
              width={g.w}
              height={bodyH}
              rx={7}
              fill="none"
              stroke={g.boxColor}
              strokeWidth={8.5}
              opacity={0.18}
            />
            {/* Gift box body */}
            <rect
              x={g.x}
              y={bodyTop}
              width={g.w}
              height={bodyH}
              rx={7}
              fill={g.boxFill}
              stroke={g.boxColor}
              strokeWidth={2.6}
            />

            {/* Slightly overhanging lid */}
            <rect
              x={g.x - 4}
              y={g.y}
              width={g.w + 8}
              height={lidH}
              rx={5}
              fill={g.boxFill}
              stroke={g.boxColor}
              strokeWidth={2.4}
            />

            {/* Vertical & horizontal ribbon */}
            <rect
              x={cx - ribbonW / 2}
              y={g.y + 1}
              width={ribbonW}
              height={g.h - 2}
              rx={2}
              fill={g.ribbonColor}
              opacity={0.28}
            />
            <line
              x1={cx}
              y1={g.y + 1}
              x2={cx}
              y2={g.y + g.h - 1}
              stroke={g.ribbonColor}
              strokeWidth={6.5}
              opacity={0.2}
            />
            <line
              x1={cx}
              y1={g.y + 1}
              x2={cx}
              y2={g.y + g.h - 1}
              stroke={g.ribbonColor}
              strokeWidth={2.6}
              opacity={0.92}
            />
            <line
              x1={g.x + 2}
              y1={bodyTop + bodyH * 0.48}
              x2={g.x + g.w - 2}
              y2={bodyTop + bodyH * 0.48}
              stroke={g.ribbonColor}
              strokeWidth={2.2}
              opacity={0.5}
              strokeDasharray="5 4"
            />

            {/* Stylized bow loops on top with soft glow under-stroke */}
            <path
              d={`M ${cx} ${g.y} C ${cx - 10} ${g.y - 20}, ${cx - 28} ${g.y - 16}, ${cx - 18} ${g.y - 4} C ${cx - 12} ${g.y + 1}, ${cx - 4} ${g.y}, ${cx} ${g.y}`}
              fill="none"
              stroke={g.ribbonColor}
              strokeWidth={7}
              strokeLinecap="round"
              opacity={0.22}
            />
            <path
              d={`M ${cx} ${g.y} C ${cx - 10} ${g.y - 20}, ${cx - 28} ${g.y - 16}, ${cx - 18} ${g.y - 4} C ${cx - 12} ${g.y + 1}, ${cx - 4} ${g.y}, ${cx} ${g.y}`}
              fill="none"
              stroke={g.ribbonColor}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <path
              d={`M ${cx} ${g.y} C ${cx + 10} ${g.y - 20}, ${cx + 28} ${g.y - 16}, ${cx + 18} ${g.y - 4} C ${cx + 12} ${g.y + 1}, ${cx + 4} ${g.y}, ${cx} ${g.y}`}
              fill="none"
              stroke={g.ribbonColor}
              strokeWidth={7}
              strokeLinecap="round"
              opacity={0.22}
            />
            <path
              d={`M ${cx} ${g.y} C ${cx + 10} ${g.y - 20}, ${cx + 28} ${g.y - 16}, ${cx + 18} ${g.y - 4} C ${cx + 12} ${g.y + 1}, ${cx + 4} ${g.y}, ${cx} ${g.y}`}
              fill="none"
              stroke={g.ribbonColor}
              strokeWidth={2.8}
              strokeLinecap="round"
            />

            {/* Code pattern printed on the gift wrapping */}
            {g.codeLines.map((line, idx) => {
              const lineCount = g.codeLines.length;
              const startY = bodyTop + bodyH / 2 - ((lineCount - 1) * 19) / 2;
              return (
                <text
                  key={idx}
                  x={cx}
                  y={startY + idx * 19}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#F4FAFC"
                  fontSize={g.w < 75 ? 12.5 : 14}
                  fontWeight={600}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                >
                  {line}
                </text>
              );
            })}

            {/* Tiny code hang-tag tucked on upper-right lid corner */}
            <g transform={`translate(${g.x + g.w - 8}, ${g.y + 4}) rotate(14)`}>
              <rect
                x={0}
                y={0}
                width={26}
                height={13}
                rx={3}
                fill="#070A0F"
                stroke={g.ribbonColor}
                strokeWidth={1.3}
              />
              <text
                x={13}
                y={6.8}
                textAnchor="middle"
                dominantBaseline="central"
                fill={g.ribbonColor}
                fontSize={7.5}
                fontWeight={600}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {g.tagText}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
});

/**
 * Hand-drawn glowing reindeer silhouette helper (used for Rudolph & companion).
 * Uses soft layered strokes instead of CSS drop-shadow filters so 60fps flight stays butter-smooth.
 */
const ReindeerFigure: React.FC<{
  id: string;
  x: number;
  y: number;
  scale?: number;
  isRudolph?: boolean;
}> = ({ id, x, y, scale = 1, isRudolph = false }) => (
  <g id={id} transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Soft amber neon outer glow */}
    <g
      fill="none"
      stroke="#F7C97E"
      strokeWidth={7.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.22}
    >
      <path d="M -28 8 C -18 -2, 8 -4, 22 2 C 29 5, 31 15, 22 19 C 10 22, -14 21, -26 16 C -31 14, -32 10, -28 8 Z" />
      <path d="M 18 3 C 24 -7, 30 -16, 36 -20 C 42 -22, 50 -19, 53 -14 C 54 -11, 47 -8, 40 -7 C 33 -5, 29 4, 24 10" />
      <path d="M 19 16 L 32 25 L 44 21 M 14 18 L 24 31 L 34 34 M -18 16 L -32 28 L -43 26 M -11 18 L -21 31 L -30 35" />
    </g>

    {/* Body & leaping legs in warm glowing amber-gold line art */}
    <g
      fill="none"
      stroke="#F7C97E"
      strokeWidth={3.1}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Torso + rump + chest */}
      <path
        d="M -28 8 C -18 -2, 8 -4, 22 2 C 29 5, 31 15, 22 19 C 10 22, -14 21, -26 16 C -31 14, -32 10, -28 8 Z"
        fill="rgba(247, 201, 126, 0.14)"
      />
      {/* Graceful neck & head facing right-upward */}
      <path
        d="M 18 3 C 24 -7, 30 -16, 36 -20 C 42 -22, 50 -19, 53 -14 C 54 -11, 47 -8, 40 -7 C 33 -5, 29 4, 24 10"
        fill="rgba(247, 201, 126, 0.16)"
      />
      {/* Short perky tail */}
      <path d="M -29 9 C -35 5, -36 1, -33 -2" />
      {/* Ear */}
      <path d="M 33 -19 C 29 -25, 26 -24, 30 -16" />
      {/* Front leaping legs */}
      <path d="M 19 16 L 32 25 L 44 21" />
      <path d="M 14 18 L 24 31 L 34 34" />
      {/* Back galloping legs */}
      <path d="M -18 16 L -32 28 L -43 26" />
      <path d="M -11 18 L -21 31 L -30 35" />
    </g>

    {/* Branched glowing antlers */}
    <g
      fill="none"
      stroke="#FFE99A"
      strokeWidth={5.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.2}
    >
      <path d="M 36 -20 C 35 -31, 31 -39, 25 -44 M 40 -20 C 44 -31, 48 -38, 54 -42" />
    </g>
    <g
      fill="none"
      stroke="#FFE99A"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 36 -20 C 35 -31, 31 -39, 25 -44" />
      <path d="M 33 -30 L 24 -31" />
      <path d="M 31 -37 L 36 -43" />
      <path d="M 40 -20 C 44 -31, 48 -38, 54 -42" />
      <path d="M 45 -30 L 53 -30" />
      <path d="M 48 -36 L 45 -43" />
    </g>

    {/* Red harness collar with golden jingle bell */}
    <path
      d="M 18 4 C 24 9, 25 14, 20 18"
      fill="none"
      stroke="#FF4548"
      strokeWidth={3.2}
      strokeLinecap="round"
    />
    <circle cx={24} cy={14} r={6} fill="#FFE945" opacity={0.22} />
    <circle cx={24} cy={14} r={3} fill="#FFE945" />

    {/* Eye */}
    <circle cx={41} cy={-15} r={1.8} fill="#FFFFFF" />

    {/* Rudolph's iconic glowing red neon nose! */}
    {isRudolph && (
      <g>
        <circle
          id="rudolph-nose-aura"
          cx={54}
          cy={-13}
          r={16}
          fill="url(#rudolphNoseGrad)"
          opacity={0.85}
        />
        <circle cx={54} cy={-13} r={7.5} fill="rgba(255, 59, 64, 0.45)" />
        <circle cx={54} cy={-13} r={4.2} fill="#FF3B40" />
      </g>
    )}
  </g>
);

/**
 * Animated flying Santa Claus in his sleigh with two leaping reindeer (including Rudolph)
 * soaring across the upper night sky and throwing glowing code-designed gift boxes
 * downward toward the tree. Rendered on a dedicated filter-free sky layer for 60fps motion.
 */
export const SantaAndReindeer: React.FC = React.memo(() => {
  const initialGifts = getThrownGifts(0);

  return (
    <g id="santa-and-reindeer-scene" data-testid="santa-and-reindeer">
      {/* Thrown glowing code gifts falling from Santa's sleigh along parabolic arcs */}
      <g id="santa-thrown-gifts" data-testid="santa-thrown-gifts">
        {initialGifts.map((gift) => (
          <g
            key={gift.id}
            id={`thrown-gift-${gift.id}`}
            data-testid={`thrown-gift-${gift.id}`}
            transform={`translate(${gift.x.toFixed(1)}, ${gift.y.toFixed(1)}) rotate(${gift.rotationDeg.toFixed(1)}) scale(${gift.scale.toFixed(2)})`}
            opacity={gift.opacity}
            visibility={gift.visible ? 'visible' : 'hidden'}
          >
            {/* Soft trailing sparkle above falling gift */}
            <circle cx={0} cy={-29} r={2.2} fill="#FFE97A" opacity={0.75} />
            <circle cx={-8} cy={-38} r={1.6} fill={gift.ribbonColor} opacity={0.55} />

            {/* Soft neon outer glow + miniature glowing code gift box */}
            <rect
              x={-18}
              y={-15}
              width={36}
              height={32}
              rx={5}
              fill="none"
              stroke={gift.color}
              strokeWidth={7.5}
              opacity={0.22}
            />
            <rect
              x={-18}
              y={-15}
              width={36}
              height={32}
              rx={5}
              fill="rgba(8, 12, 18, 0.78)"
              stroke={gift.color}
              strokeWidth={2.2}
            />
            <rect
              x={-20}
              y={-18}
              width={40}
              height={8}
              rx={3}
              fill="rgba(8, 12, 18, 0.85)"
              stroke={gift.color}
              strokeWidth={2}
            />
            {/* Ribbon & bow */}
            <line
              x1={0}
              y1={-18}
              x2={0}
              y2={17}
              stroke={gift.ribbonColor}
              strokeWidth={2.2}
              opacity={0.9}
            />
            <path
              d="M 0 -18 C -7 -28, -16 -25, -10 -18 M 0 -18 C 7 -28, 16 -25, 10 -18"
              fill="none"
              stroke={gift.ribbonColor}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* Code label on tossed gift */}
            <text
              x={0}
              y={4}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#FFFFFF"
              fontSize={10.5}
              fontWeight={700}
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              {gift.codeText}
            </text>
          </g>
        ))}
      </g>

      {/* Moving Santa Claus sleigh + 2 reindeer team (positioned via RAF transform) */}
      <g
        id="santa-flight-group"
        data-testid="santa-flight-group"
        transform="translate(40, -18)"
      >
        {/* Shimmering code stardust trail behind sleigh */}
        <g
          fill="#FFE97A"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight={600}
          opacity={0.78}
        >
          <text x={-56} y={64} fontSize={13} opacity={0.48}>
            0
          </text>
          <text x={-36} y={52} fontSize={14} opacity={0.68}>
            ✦
          </text>
          <text x={-16} y={64} fontSize={12} opacity={0.58}>
            1
          </text>
          <text x={-44} y={32} fontSize={11} opacity={0.44}>
            *
          </text>
          <path
            d="M -62 50 Q -30 42, 4 44"
            fill="none"
            stroke="#FFE97A"
            strokeWidth={1.6}
            strokeDasharray="4 6"
            opacity={0.5}
          />
        </g>

        {/* Golden glowing reins connecting Santa to both reindeer */}
        <g
          fill="none"
          stroke="#FFE97A"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.2}
        >
          <path d="M 106 24 C 136 22, 162 12, 186 4" />
          <path d="M 106 27 C 160 26, 212 -2, 264 -18" />
        </g>
        <g
          fill="none"
          stroke="#FFE97A"
          strokeWidth={1.9}
          strokeLinecap="round"
          opacity={0.84}
        >
          <path d="M 106 24 C 136 22, 162 12, 186 4" />
          <path d="M 106 27 C 160 26, 212 -2, 264 -18" />
        </g>

        {/* Companion Reindeer */}
        <ReindeerFigure id="reindeer-back" x={176} y={-2} scale={0.88} />

        {/* Lead Reindeer — Rudolph with glowing red nose! */}
        <ReindeerFigure id="reindeer-rudolph" x={262} y={-24} scale={0.94} isRudolph />

        {/* Santa's Crimson Sleigh & Santa Claus */}
        <g transform="translate(0, -6)">
          {/* Overflowing code-gift sack behind Santa */}
          <path
            d="M 16 40 C 6 26, 12 6, 30 4 C 46 2, 56 16, 52 38 Z"
            fill="none"
            stroke="#4BFF4E"
            strokeWidth={7.5}
            opacity={0.2}
          />
          <path
            d="M 16 40 C 6 26, 12 6, 30 4 C 46 2, 56 16, 52 38 Z"
            fill="rgba(75, 255, 78, 0.16)"
            stroke="#4BFF4E"
            strokeWidth={2.4}
          />
          <text
            x={31}
            y={25}
            textAnchor="middle"
            fill="#A6FFAC"
            fontSize={11}
            fontWeight={700}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {'{ }'}
          </text>

          {/* Santa's gift-tossing back arm (animated when tossing a gift!) */}
          <g id="santa-throw-arm" transform="translate(58, 22)">
            <path
              d="M 0 0 C -8 -8, -14 -14, -18 -20"
              fill="none"
              stroke="#FF4548"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx={-19} cy={-21} r={3.8} fill="#FFFFFF" />
          </g>

          {/* Santa Claus torso & red coat */}
          <path
            d="M 52 44 C 50 22, 60 12, 74 12 C 88 12, 95 24, 93 44 Z"
            fill="none"
            stroke="#FF4548"
            strokeWidth={8}
            opacity={0.22}
          />
          <path
            d="M 52 44 C 50 22, 60 12, 74 12 C 88 12, 95 24, 93 44 Z"
            fill="rgba(255, 58, 62, 0.32)"
            stroke="#FF4548"
            strokeWidth={2.8}
          />
          {/* White fur coat trim */}
          <line x1={73} y1={16} x2={73} y2={42} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />

          {/* Santa front arm holding reins */}
          <path
            d="M 88 24 C 98 20, 105 24, 108 29"
            fill="none"
            stroke="#FF4548"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <circle cx={109} cy={30} r={4} fill="#FFFFFF" />

          {/* Santa head */}
          <circle
            cx={73}
            cy={1}
            r={12.5}
            fill="rgba(255, 224, 198, 0.24)"
            stroke="#FFE0C8"
            strokeWidth={2.3}
          />
          <circle cx={77} cy={-1} r={1.8} fill="#FFFFFF" />

          {/* Fluffy white Santa beard */}
          <path
            d="M 62 3 C 62 15, 70 21, 78 19 C 86 17, 88 9, 85 3 C 80 7, 68 7, 62 3 Z"
            fill="rgba(255, 255, 255, 0.88)"
            stroke="#FFFFFF"
            strokeWidth={1.6}
          />

          {/* Santa red hat with white trim & pom-pom */}
          <path
            d="M 60 -5 C 62 -20, 74 -26, 85 -14 C 78 -14, 71 -13, 60 -5 Z"
            fill="rgba(255, 58, 62, 0.45)"
            stroke="#FF4548"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path
            d="M 59 -5 C 66 -9, 78 -9, 85 -5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={4.2}
            strokeLinecap="round"
          />
          <circle cx={55} cy={-14} r={7} fill="#FFFFFF" opacity={0.25} />
          <circle cx={55} cy={-14} r={4.2} fill="#FFFFFF" />
          <path d="M 63 -16 C 59 -18, 57 -17, 56 -15" fill="none" stroke="#FF4548" strokeWidth={2.5} />

          {/* Hand-drawn glowing crimson sleigh body */}
          <path
            d="M 4 36 C 12 40, 22 44, 48 44 L 86 44 C 102 44, 114 34, 120 22 C 122 36, 114 58, 96 64 L 22 64 C 8 64, 0 50, 4 36 Z"
            fill="none"
            stroke="#FF4548"
            strokeWidth={9}
            strokeLinejoin="round"
            opacity={0.22}
          />
          <path
            d="M 4 36 C 12 40, 22 44, 48 44 L 86 44 C 102 44, 114 34, 120 22 C 122 36, 114 58, 96 64 L 22 64 C 8 64, 0 50, 4 36 Z"
            fill="rgba(255, 52, 58, 0.26)"
            stroke="#FF4548"
            strokeWidth={3.1}
            strokeLinejoin="round"
          />
          {/* Gold decorative scroll along sleigh side */}
          <path
            d="M 26 54 Q 62 49, 98 54"
            fill="none"
            stroke="#FFE945"
            strokeWidth={2.2}
            strokeLinecap="round"
          />

          {/* Curved golden sleigh runners */}
          <g fill="none" stroke="#FFE945" strokeWidth={7.5} strokeLinecap="round" opacity={0.22}>
            <path d="M 6 77 L 106 77 C 122 77, 132 69, 130 58 C 128 52, 122 52, 120 57" />
          </g>
          <g fill="none" stroke="#FFE945" strokeWidth={3.1} strokeLinecap="round">
            <path d="M 6 77 L 106 77 C 122 77, 132 69, 130 58 C 128 52, 122 52, 120 57" />
            <line x1={30} y1={64} x2={26} y2={77} />
            <line x1={88} y1={64} x2={92} y2={77} />
          </g>
        </g>
      </g>
    </g>
  );
});
