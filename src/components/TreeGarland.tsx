import React from 'react';
import { STATIC_COLORS } from '../animation/timeline';

/**
 * Hand-drawn glowing 5-pointed rounded Christmas star matching the exact
 * silhouette, subtle tilt, and warm golden breathing aura of the reference video.
 */
export const TreeStar: React.FC = React.memo(() => {
  const starPath = `
    M 0 -55
    C 5 -55, 11 -30, 16 -22
    C 24 -20, 49 -20, 53 -15
    C 57 -10, 36 7, 31 14
    C 32 23, 42 47, 37 51
    C 31 55, 11 38, 3 35
    C -5 38, -25 55, -31 51
    C -37 47, -27 23, -27 14
    C -33 7, -54 -9, -50 -15
    C -46 -21, -21 -20, -14 -23
    C -10 -31, -4 -55, 0 -55 Z
  `;

  return (
    <g id="tree-star-group" transform="translate(536, 149) rotate(-4)">
      <circle
        id="star-outer-aura"
        cx={0}
        cy={0}
        r={124}
        fill="url(#starAuraGrad)"
        opacity={0.85}
      />
      <circle
        id="star-inner-aura"
        cx={0}
        cy={0}
        r={78}
        fill="url(#starInnerAuraGrad)"
        opacity={0.9}
      />
      <g id="star-body-group">
        {/* Soft layered halo strokes replace expensive per-frame drop-shadow blurs */}
        <path
          d={starPath}
          fill="none"
          stroke="#FFC230"
          strokeWidth={18}
          strokeLinejoin="round"
          opacity={0.18}
        />
        <path
          d={starPath}
          fill="none"
          stroke="#FFE85C"
          strokeWidth={9}
          strokeLinejoin="round"
          opacity={0.34}
        />
        <path
          d={starPath}
          fill="url(#starBodyGrad)"
          stroke="#FFF07A"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
});

/**
 * Exact teal calligraphic spiral Christmas tree garland traced from the
 * 1080x1440 reference video frames. Uses layered feathered cubic Bézier
 * strokes for an authentic Procreate brush texture with smooth outer-turn
 * fullness and exact silhouette fidelity.
 */
export const TreeGarland: React.FC = () => {
  const spinePath = `
    M 548 273
    C 480 274, 422 282, 422 294
    C 422 308, 498 306, 570 307
    C 638 308, 678 308, 677 316
    C 676 326, 616 334, 535 348
    C 444 363, 352 378, 352 392
    C 352 406, 445 401, 558 400
    C 665 399, 725 402, 723 418
    C 721 436, 650 450, 540 468
    C 430 486, 319 494, 319 512
    C 319 532, 442 531, 578 529
    C 700 527, 788 518, 787 531
    C 786 544, 682 560, 558 583
    C 428 608, 249 634, 249 658
    C 249 678, 378 677, 560 676
    C 728 675, 862 673, 861 695
    C 860 718, 742 732, 578 757
    C 412 782, 178 796, 178 814
    C 178 828, 356 822, 562 820
    C 764 818, 926 816, 925 831
    C 924 846, 768 866, 560 896
    C 348 926, 79 956, 79 972
    C 79 984, 326 975, 565 975
    C 800 975, 976 968, 975 977
    C 974 990, 790 1008, 565 1038
    C 340 1068, 32 1102, 32 1126
    C 32 1152, 240 1150, 540 1150
    C 835 1150, 1044 1146, 1044 1157
    C 1044 1166, 875 1166, 718 1164
    C 618 1162, 554 1166, 536 1169
  `;

  // Softly feathered brush swells nested smoothly along each outer curve
  const turnBends = [
    'M 455 278 C 425 284, 419 294, 434 303',
    'M 642 308 C 676 309, 682 316, 658 323',
    'M 384 378 C 350 385, 349 396, 376 402',
    'M 684 401 C 724 404, 728 418, 700 434',
    'M 358 494 C 318 501, 315 516, 346 527',
    'M 752 522 C 788 521, 792 531, 764 539',
    'M 294 638 C 248 647, 244 664, 276 673',
    'M 822 676 C 864 679, 868 698, 834 714',
    'M 218 801 C 176 807, 174 818, 206 823',
    'M 888 819 C 928 820, 930 832, 896 841',
    'M 122 962 C 78 967, 76 976, 112 979',
    'M 940 971 C 978 970, 980 979, 944 985',
    'M 78 1106 C 28 1116, 26 1138, 66 1147',
    'M 1004 1149 C 1046 1150, 1048 1159, 1010 1163',
  ];

  return (
    <g id="tree-garland-group" opacity={0.86}>
      {/* Soft wide under-stroke for organic felt/chalk texture */}
      <path
        d={spinePath}
        fill="none"
        stroke="#244B46"
        strokeWidth={8.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.4}
      />
      {/* Main continuous teal ribbon */}
      <path
        d={spinePath}
        fill="none"
        stroke={STATIC_COLORS.tealGarland}
        strokeWidth={5.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Two-pass feathered outer-turn fullness (no hard edges) */}
      {turnBends.map((d, i) => (
        <g key={i}>
          <path
            d={d}
            fill="none"
            stroke={STATIC_COLORS.tealGarland}
            strokeWidth={7.8}
            strokeLinecap="round"
            opacity={0.42}
          />
          <path
            d={d}
            fill="none"
            stroke={STATIC_COLORS.tealGarland}
            strokeWidth={10.5}
            strokeLinecap="round"
            opacity={0.22}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Tall graceful hand-drawn white parentheses framing Newton's Three Laws (the trunk).
 */
export const TrunkParentheses: React.FC = () => (
  <g id="trunk-parentheses" className="ch-W">
    <path
      d="M 397 1178 C 374 1212, 374 1276, 397 1310"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.1}
      strokeLinecap="round"
    />
    <path
      d="M 683 1178 C 706 1212, 706 1276, 683 1310"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.1}
      strokeLinecap="round"
    />
  </g>
);
