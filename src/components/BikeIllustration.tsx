import type { AccentShape, BikeConfigSelection, BikeModel } from '../data/bikes';
import { BASKET_COLORS, SADDLE_COLORS } from '../data/bikes';

interface WheelProps {
  cx: number;
  cy: number;
  r: number;
  styleId: string;
  tireWall: string;
  frameAccent: string;
  knobby?: boolean;
  isRear?: boolean;
}

function BikeWheel({
  cx,
  cy,
  r,
  styleId,
  tireWall,
  frameAccent,
  knobby,
  isRear,
}: WheelProps) {
  const tireThickness = knobby ? 22 : 16;
  const wallR = r - tireThickness * 0.45;
  const rimR = r - tireThickness;
  const innerRimR = styleId === 'aero' ? rimR - 20 : rimR - 8;

  const renderSpokes = () => {
    if (styleId === 'five-spoke') {
      const angles = [0, 72, 144, 216, 288];
      return angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const pRad1 = ((deg - 11) * Math.PI) / 180;
        const pRad2 = ((deg + 11) * Math.PI) / 180;
        const x1 = cx + Math.cos(pRad1) * 18;
        const y1 = cy + Math.sin(pRad1) * 18;
        const x2 = cx + Math.cos(rad) * innerRimR;
        const y2 = cy + Math.sin(rad) * innerRimR;
        const x3 = cx + Math.cos(pRad2) * 18;
        const y3 = cy + Math.sin(pRad2) * 18;
        return (
          <polygon
            key={deg}
            points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
            fill="#2A2F3D"
            opacity="0.92"
          />
        );
      });
    }

    if (styleId === 'mag') {
      const angles = [15, 135, 255];
      return angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const pRad1 = ((deg - 18) * Math.PI) / 180;
        const pRad2 = ((deg + 18) * Math.PI) / 180;
        const x1 = cx + Math.cos(pRad1) * 20;
        const y1 = cy + Math.sin(pRad1) * 20;
        const x2 = cx + Math.cos(rad - 0.09) * innerRimR;
        const y2 = cy + Math.sin(rad - 0.09) * innerRimR;
        const x3 = cx + Math.cos(rad + 0.09) * innerRimR;
        const y3 = cy + Math.sin(rad + 0.09) * innerRimR;
        const x4 = cx + Math.cos(pRad2) * 20;
        const y4 = cy + Math.sin(pRad2) * 20;
        return (
          <polygon
            key={deg}
            points={`${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`}
            fill="#232732"
          />
        );
      });
    }

    const spokeCount = styleId === 'aero' ? 12 : 20;
    const spokes = [];
    for (let i = 0; i < spokeCount; i++) {
      const a1 = ((i / spokeCount) * 360 * Math.PI) / 180;
      const a2 = a1 + (styleId === 'classic' ? (i % 2 === 0 ? 0.24 : -0.24) : 0.06);
      const sx = cx + Math.cos(a1) * 12;
      const sy = cy + Math.sin(a1) * 12;
      const ex = cx + Math.cos(a2) * innerRimR;
      const ey = cy + Math.sin(a2) * innerRimR;
      spokes.push(
        <line
          key={i}
          x1={sx}
          y1={sy}
          x2={ex}
          y2={ey}
          stroke={styleId === 'classic' ? '#586073' : '#2E3342'}
          strokeWidth={styleId === 'aero' ? 3.2 : 2.1}
          strokeLinecap="round"
          opacity={0.85}
        />
      );
    }
    return spokes;
  };

  return (
    <g>
      {/* Knobby tread teeth for MTB */}
      {knobby && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 1.5}
          fill="none"
          stroke="#191C22"
          strokeWidth="6"
          strokeDasharray="10 13"
        />
      )}

      {/* Outer rubber tire */}
      <circle
        cx={cx}
        cy={cy}
        r={r - tireThickness / 2}
        fill="none"
        stroke="#1C1F26"
        strokeWidth={tireThickness}
      />

      {/* Sidewall accent (tan wall or dark satin) */}
      <circle
        cx={cx}
        cy={cy}
        r={wallR - 2}
        fill="none"
        stroke={tireWall}
        strokeWidth={5.5}
        opacity={tireWall === '#252830' || tireWall === '#262930' ? 0.55 : 0.95}
      />

      {/* Rim */}
      <circle
        cx={cx}
        cy={cy}
        r={(rimR + innerRimR) / 2}
        fill="none"
        stroke={styleId === 'aero' ? '#1E222B' : '#3C4252'}
        strokeWidth={rimR - innerRimR}
      />
      <circle
        cx={cx}
        cy={cy}
        r={innerRimR}
        fill="none"
        stroke={frameAccent}
        strokeWidth={2.5}
        opacity={0.65}
      />

      {/* Spokes */}
      {renderSpokes()}

      {/* Disc Brake Rotor */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.24}
        fill="none"
        stroke="#9BA3B4"
        strokeWidth="3.5"
        strokeDasharray="7 5"
        opacity="0.75"
      />

      {/* Rear Hub Motor / Cassette */}
      {isRear && (
        <circle cx={cx} cy={cy} r={20} fill="#363B48" stroke="#1E222A" strokeWidth="3" />
      )}

      {/* Center Hub */}
      <circle cx={cx} cy={cy} r={11} fill="#1E222B" />
      <circle cx={cx} cy={cy} r={4.5} fill="#C6CCD8" />
    </g>
  );
}

function SaddleAttachment({
  x,
  y,
  color,
  sporty,
}: {
  x: number;
  y: number;
  color: string;
  sporty?: boolean;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Seat rails */}
      <path
        d="M-24 10 L18 10 M-8 10 L-4 20"
        stroke="#525866"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Saddle body */}
      {sporty ? (
        <path
          d="M-46 2 C-34 -6 -10 -2 10 2 C28 5 44 1 48 6 C46 13 24 14 2 13 C-22 12 -42 13 -48 8 Z"
          fill={color}
          stroke="#151923"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
      ) : (
        <path
          d="M-48 0 C-30 -10 -8 -4 14 0 C32 3 46 0 48 7 C46 16 20 17 -2 16 C-26 15 -44 17 -50 9 Z"
          fill={color}
          stroke="#151923"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
      )}
    </g>
  );
}

function HandlebarAttachment({
  x,
  y,
  styleId,
  stemColor,
}: {
  x: number;
  y: number;
  styleId: string;
  stemColor: string;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Stem neck */}
      <path
        d="M0 16 L8 -2 L28 -4"
        fill="none"
        stroke={stemColor}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {styleId === 'drop' && (
        <>
          <path
            d="M26 -4 L54 -4 C76 -4 88 12 86 34 C84 54 68 64 46 62 L32 59"
            fill="none"
            stroke="#1E222B"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Brake hood */}
          <path
            d="M48 -11 L66 -18 L72 -3 L54 1 Z"
            fill="#2B303C"
          />
        </>
      )}

      {styleId === 'cruiser' && (
        <>
          <path
            d="M24 -4 C10 -14 -16 -12 -32 -2"
            fill="none"
            stroke="#3C4252"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M-18 -8 L-38 2"
            fill="none"
            stroke="#1E222B"
            strokeWidth="14"
            strokeLinecap="round"
          />
        </>
      )}

      {styleId === 'riser' && (
        <>
          <path
            d="M24 -4 C12 -20 -6 -22 -24 -16"
            fill="none"
            stroke="#2B303C"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M-12 -19 L-34 -14"
            fill="none"
            stroke="#1B1E26"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M14 -14 L28 -2"
            fill="none"
            stroke="#6C7385"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </>
      )}

      {styleId === 'flat' && (
        <>
          <path
            d="M26 -4 L-22 -4"
            fill="none"
            stroke="#2D323E"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M-6 -4 L-28 -4"
            fill="none"
            stroke="#181B22"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M10 -2 L28 10"
            fill="none"
            stroke="#596070"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
}

function BasketAttachment({
  x,
  y,
  axleX,
  axleY,
  color,
}: {
  x: number;
  y: number;
  axleX: number;
  axleY: number;
  color: string;
}) {
  const isLight = color === '#D8C7A8';
  const strokeCol = isLight ? '#7A684D' : '#12151D';
  return (
    <g>
      {/* Mounting stays to front fork/axle */}
      <line
        x1={x + 42}
        y1={y + 82}
        x2={axleX}
        y2={axleY - 24}
        stroke="#434957"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        x1={x}
        y1={y + 34}
        x2={x - 28}
        y2={y + 38}
        stroke="#434957"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Basket Wire Mesh Body */}
      <g transform={`translate(${x}, ${y})`}>
        <polygon
          points="0,0 116,4 102,82 10,82"
          fill={color}
          fillOpacity="0.16"
          stroke={color}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Rim & cross bars */}
        <line x1="2" y1="26" x2="111" y2="28" stroke={color} strokeWidth="4.5" />
        <line x1="6" y1="54" x2="106" y2="55" stroke={color} strokeWidth="4.5" />
        <line x1="30" y1="2" x2="34" y2="82" stroke={color} strokeWidth="4.5" />
        <line x1="60" y1="3" x2="58" y2="82" stroke={color} strokeWidth="4.5" />
        <line x1="88" y1="4" x2="82" y2="82" stroke={color} strokeWidth="4.5" />
        <polygon
          points="0,0 116,4 102,82 10,82"
          fill="none"
          stroke={strokeCol}
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function CrankAndChain({
  rearX,
  rearY,
  bbX,
  bbY,
  belt,
}: {
  rearX: number;
  rearY: number;
  bbX: number;
  bbY: number;
  belt?: boolean;
}) {
  return (
    <g>
      {/* Chain / Belt */}
      <line
        x1={rearX}
        y1={rearY - 12}
        x2={bbX}
        y2={bbY - 26}
        stroke={belt ? '#23262E' : '#4E5463'}
        strokeWidth={belt ? 6 : 4}
        strokeDasharray={belt ? undefined : '5 4'}
      />
      <line
        x1={rearX}
        y1={rearY + 12}
        x2={bbX}
        y2={bbY + 26}
        stroke={belt ? '#23262E' : '#4E5463'}
        strokeWidth={belt ? 6 : 4}
        strokeDasharray={belt ? undefined : '5 4'}
      />

      {/* Chainring */}
      <circle
        cx={bbX}
        cy={bbY}
        r={28}
        fill="#252934"
        stroke="#62697A"
        strokeWidth="4"
      />
      <circle cx={bbX} cy={bbY} r={14} fill="#3F4554" />

      {/* Crank arm & pedal */}
      <line
        x1={bbX}
        y1={bbY}
        x2={bbX + 34}
        y2={bbY + 46}
        stroke="#222630"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <rect
        x={bbX + 20}
        y={bbY + 42}
        width="30"
        height="9"
        rx="4"
        fill="#151820"
      />
    </g>
  );
}

export function BikeIllustration({
  bike,
  config,
  className,
}: {
  bike: BikeModel;
  config: BikeConfigSelection;
  className?: string;
}) {
  const saddleColor = SADDLE_COLORS[config.saddle] ?? SADDLE_COLORS.black;
  const basketColor =
    config.basket !== 'none' ? BASKET_COLORS[config.basket] : undefined;

  const isFold = bike.type === 'fold';
  const isTrail = bike.type === 'trail';
  const isRoad = bike.type === 'road';
  const isGravel = bike.type === 'gravel';
  const isTrack = bike.type === 'track';

  const rearX = isFold ? 288 : 262;
  const rearY = isFold ? 502 : 466;
  const frontX = isFold ? 700 : 726;
  const frontY = isFold ? 502 : 466;
  const wheelR = isFold ? 130 : 166;

  // Frame anchor coords per bike type
  const bb = isFold
    ? { x: 455, y: 514 }
    : isTrail
    ? { x: 448, y: 480 }
    : { x: 444, y: 486 };

  const seatTop = isFold
    ? { x: 356, y: 248 }
    : isTrail
    ? { x: 364, y: 236 }
    : { x: 364, y: 214 };

  const stemTop = isFold
    ? { x: 616, y: 186 }
    : isTrail
    ? { x: 616, y: 230 }
    : { x: 634, y: 262 };

  const basketAnchor = isFold
    ? { x: 662, y: 254 }
    : { x: 672, y: 288 };

  return (
    <svg
      viewBox="0 0 986 666"
      fill="none"
      className={className ?? 'w-full h-full'}
      aria-label={bike.label}
    >
      {/* Soft Ground Shadow */}
      <ellipse
        cx="493"
        cy="642"
        rx={isFold ? 295 : 335}
        ry="13"
        fill="#0E1426"
        opacity="0.11"
      />

      {/* Front & Rear Wheels (transparent interior shows random shapes behind!) */}
      <BikeWheel
        cx={rearX}
        cy={rearY}
        r={wheelR}
        styleId={config.wheels}
        tireWall={bike.tireWall}
        frameAccent={bike.frameShade}
        knobby={isTrail}
        isRear
      />
      <BikeWheel
        cx={frontX}
        cy={frontY}
        r={wheelR}
        styleId={config.wheels}
        tireWall={bike.tireWall}
        frameAccent={bike.frameShade}
        knobby={isTrail}
      />

      {/* Fenders for Fold One */}
      {isFold && (
        <g stroke="#222630" strokeWidth="8" strokeLinecap="round" fill="none">
          <path d="M 164 466 A 138 138 0 0 1 398 416" />
          <path d="M 604 396 A 138 138 0 0 1 826 446" />
        </g>
      )}

      {/* Chain / Belt Drive */}
      <CrankAndChain
        rearX={rearX}
        rearY={rearY}
        bbX={bb.x}
        bbY={bb.y}
        belt={isTrack}
      />

      {/* Frame Geometry per Bike Type */}
      {isFold && (
        <g>
          {/* Rear stays */}
          <path
            d={`M ${rearX} ${rearY} L ${bb.x} ${bb.y} M ${rearX} ${rearY} L 392 384`}
            stroke={bike.frameShade}
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Seatpost */}
          <line
            x1="392"
            y1="384"
            x2={seatTop.x}
            y2={seatTop.y + 12}
            stroke="#2B303C"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Seat tube */}
          <line
            x1={bb.x}
            y1={bb.y}
            x2="392"
            y2="384"
            stroke={bike.frameColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Curved step-through hydroformed beam */}
          <path
            d={`M 652 332 C 570 354 510 478 ${bb.x} ${bb.y}`}
            stroke={bike.frameColor}
            strokeWidth="30"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M 652 332 C 570 354 510 478 ${bb.x} ${bb.y}`}
            stroke={bike.frameHighlight}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
          {/* Folding hinge latch */}
          <rect
            x="534"
            y="412"
            width="24"
            height="38"
            rx="6"
            transform="rotate(-38 546 431)"
            fill="#2B303C"
          />
          {/* Headtube */}
          <line
            x1="644"
            y1="296"
            x2="660"
            y2="362"
            stroke={bike.frameColor}
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Telescopic folding stem */}
          <line
            x1="646"
            y1="302"
            x2={stemTop.x}
            y2={stemTop.y + 10}
            stroke="#2B303C"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Front fork */}
          <line
            x1="658"
            y1="354"
            x2={frontX}
            y2={frontY}
            stroke={bike.frameColor}
            strokeWidth="18"
            strokeLinecap="round"
          />
        </g>
      )}

      {isRoad && (
        <g>
          {/* Rear stays */}
          <line
            x1={rearX}
            y1={rearY}
            x2={bb.x}
            y2={bb.y}
            stroke={bike.frameShade}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <line
            x1={rearX}
            y1={rearY}
            x2="394"
            y2="334"
            stroke={bike.frameShade}
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Aero Seatpost */}
          <line
            x1="382"
            y1="292"
            x2={seatTop.x}
            y2={seatTop.y + 10}
            stroke="#222630"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Seat tube */}
          <line
            x1={bb.x}
            y1={bb.y}
            x2="382"
            y2="292"
            stroke={bike.frameColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Top tube */}
          <line
            x1="382"
            y1="294"
            x2="638"
            y2="278"
            stroke={bike.frameColor}
            strokeWidth="20"
            strokeLinecap="round"
          />
          {/* Deep aero downtube */}
          <line
            x1={bb.x}
            y1={bb.y}
            x2="646"
            y2="324"
            stroke={bike.frameColor}
            strokeWidth="28"
            strokeLinecap="round"
          />
          {/* Headtube */}
          <line
            x1="636"
            y1="272"
            x2="652"
            y2="332"
            stroke={bike.frameColor}
            strokeWidth="24"
            strokeLinecap="round"
          />
          {/* Aero Fork */}
          <line
            x1="649"
            y1="326"
            x2={frontX}
            y2={frontY}
            stroke={bike.frameColor}
            strokeWidth="18"
            strokeLinecap="round"
          />
        </g>
      )}

      {isTrail && (
        <g>
          {/* Rear triangle */}
          <line
            x1={rearX}
            y1={rearY}
            x2={bb.x}
            y2={bb.y}
            stroke={bike.frameShade}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <line
            x1={rearX}
            y1={rearY}
            x2="394"
            y2="338"
            stroke={bike.frameShade}
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Dropper post */}
          <line
            x1="388"
            y1="328"
            x2={seatTop.x}
            y2={seatTop.y + 10}
            stroke="#1F232C"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Seat tube */}
          <line
            x1={bb.x}
            y1={bb.y}
            x2="388"
            y2="328"
            stroke={bike.frameColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Sloping MTB top tube */}
          <line
            x1="388"
            y1="330"
            x2="622"
            y2="250"
            stroke={bike.frameColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Heavy downtube */}
          <line
            x1={bb.x}
            y1={bb.y}
            x2="636"
            y2="298"
            stroke={bike.frameColor}
            strokeWidth="28"
            strokeLinecap="round"
          />
          {/* Headtube */}
          <line
            x1="616"
            y1="238"
            x2="638"
            y2="306"
            stroke={bike.frameColor}
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Suspension Fork Stanchions + Lowers */}
          <line
            x1="636"
            y1="296"
            x2="678"
            y2="378"
            stroke="#B48E54"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <line
            x1="674"
            y1="370"
            x2={frontX}
            y2={frontY}
            stroke="#1E222B"
            strokeWidth="20"
            strokeLinecap="round"
          />
        </g>
      )}

      {isGravel && (
        <g>
          <line
            x1={rearX}
            y1={rearY}
            x2={bb.x}
            y2={bb.y}
            stroke={bike.frameShade}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <line
            x1={rearX}
            y1={rearY}
            x2="382"
            y2="302"
            stroke={bike.frameShade}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <line
            x1="382"
            y1="300"
            x2={seatTop.x}
            y2={seatTop.y + 10}
            stroke="#262A34"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <line
            x1={bb.x}
            y1={bb.y}
            x2="382"
            y2="300"
            stroke={bike.frameColor}
            strokeWidth="19"
            strokeLinecap="round"
          />
          <line
            x1="382"
            y1="302"
            x2="634"
            y2="274"
            stroke={bike.frameColor}
            strokeWidth="18"
            strokeLinecap="round"
          />
          <line
            x1={bb.x}
            y1={bb.y}
            x2="648"
            y2="322"
            stroke={bike.frameColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Compact Adventure Half-Frame Pack */}
          <polygon
            points="414,310 612,288 574,344 434,344"
            fill="#69533B"
            opacity="0.92"
          />
          <line
            x1="634"
            y1="268"
            x2="650"
            y2="328"
            stroke={bike.frameColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          <line
            x1="648"
            y1="322"
            x2={frontX}
            y2={frontY}
            stroke={bike.frameColor}
            strokeWidth="16"
            strokeLinecap="round"
          />
        </g>
      )}

      {isTrack && (
        <g>
          <line
            x1={rearX}
            y1={rearY}
            x2={bb.x}
            y2={bb.y}
            stroke={bike.frameShade}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <line
            x1={rearX}
            y1={rearY}
            x2="384"
            y2="288"
            stroke={bike.frameShade}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <line
            x1="384"
            y1="288"
            x2={seatTop.x}
            y2={seatTop.y + 10}
            stroke="#596070"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <line
            x1={bb.x}
            y1={bb.y}
            x2="384"
            y2="288"
            stroke={bike.frameColor}
            strokeWidth="20"
            strokeLinecap="round"
          />
          {/* Horizontal track top tube */}
          <line
            x1="384"
            y1="288"
            x2="638"
            y2="282"
            stroke={bike.frameColor}
            strokeWidth="19"
            strokeLinecap="round"
          />
          <line
            x1={bb.x}
            y1={bb.y}
            x2="650"
            y2="328"
            stroke={bike.frameColor}
            strokeWidth="23"
            strokeLinecap="round"
          />
          <line
            x1="636"
            y1="274"
            x2="652"
            y2="332"
            stroke={bike.frameColor}
            strokeWidth="23"
            strokeLinecap="round"
          />
          <line
            x1="649"
            y1="326"
            x2={frontX}
            y2={frontY}
            stroke={bike.frameColor}
            strokeWidth="16"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Optional Front Basket */}
      {basketColor && (
        <BasketAttachment
          x={basketAnchor.x}
          y={basketAnchor.y}
          axleX={frontX}
          axleY={frontY}
          color={basketColor}
        />
      )}

      {/* Live Saddle */}
      <SaddleAttachment
        x={seatTop.x}
        y={seatTop.y}
        color={saddleColor}
        sporty={isRoad || isTrack}
      />

      {/* Live Handlebar */}
      <HandlebarAttachment
        x={stemTop.x}
        y={stemTop.y}
        styleId={config.handlebar}
        stemColor={isFold ? '#2B303C' : bike.frameShade}
      />
    </svg>
  );
}

export function WheelPreview({
  wheelId,
  size,
}: {
  wheelId: string;
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
    >
      <BikeWheel
        cx={110}
        cy={110}
        r={96}
        styleId={wheelId}
        tireWall="#C99B6B"
        frameAccent="#3A5EB8"
      />
    </svg>
  );
}

export function AccentShapeSvg({ shape }: { shape: AccentShape }) {
  const fillVar =
    shape.tone === 'hi'
      ? 'var(--cobalt-hi)'
      : shape.tone === 'tint'
      ? 'var(--tint)'
      : shape.tone === 'plus'
      ? 'var(--plus)'
      : 'var(--accent)';

  return (
    <svg
      viewBox="0 0 120 120"
      className="w-full h-full overflow-visible"
      aria-hidden="true"
    >
      {shape.kind === 'circle' && (
        <circle cx="60" cy="60" r="52" fill={fillVar} />
      )}
      {shape.kind === 'ring' && (
        <circle
          cx="60"
          cy="60"
          r="42"
          fill="none"
          stroke={fillVar}
          strokeWidth="16"
        />
      )}
      {shape.kind === 'capsule' && (
        <rect x="8" y="30" width="104" height="60" rx="30" fill={fillVar} />
      )}
      {shape.kind === 'arch' && (
        <path
          d="M14 104 V58 A46 46 0 0 1 106 58 V104 Z"
          fill={fillVar}
        />
      )}
      {shape.kind === 'diamond' && (
        <rect
          x="22"
          y="22"
          width="76"
          height="76"
          rx="22"
          transform="rotate(45 60 60)"
          fill={fillVar}
        />
      )}
      {shape.kind === 'blob' && (
        <path
          d="M64 10 C94 12 112 36 108 66 C104 96 76 112 46 108 C18 104 8 76 14 48 C20 22 38 8 64 10 Z"
          fill={fillVar}
        />
      )}
    </svg>
  );
}
