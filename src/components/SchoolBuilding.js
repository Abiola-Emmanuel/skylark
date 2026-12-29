// The drawing is 1440 wide and 540 high. The ground line is at y = 500.
// The drawing animation is in globals.css. --delay sets when each group starts.

const wall = "fill-brand-light";
const dark = "fill-brand-shade";
const lit = "fill-brand-pale";
const solid = "fill-white";

function Line(props) {
  return <path pathLength="1" {...props} />;
}

function Box({ x, y, width, height, className }) {
  return (
    <Line
      className={className}
      d={`M${x} ${y}h${width}v${height}h${-width}Z`}
    />
  );
}

function Tree({ x, size }) {
  return (
    <g
      transform={`translate(${x} 500) scale(${size})`}
      strokeWidth={2 / size}
    >
      <Line d="M0 0v-90M0-55l16-20M0-40l-15-18" />
      <Line
        className={dark}
        d="M-46-88c-26-30-4-66 20-62c8-34 54-30 58 2c30 2 38 42 14 60c-20 16-70 16-92 0Z"
      />
    </g>
  );
}

function Wing({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <Box x={0} y={286} width={450} height={214} className={wall} />
      <Line className={dark} d="M-18 286 34 232H416L468 286Z" />
      <Line d="M0 392h450M0 400h450" />
      {[28, 88, 148, 208, 268, 328, 388].map((left, index) => {
        const isLit = index % 3 === 1;
        return (
          <g key={left}>
            <Box
              x={left}
              y={312}
              width={34}
              height={56}
              className={isLit ? lit : dark}
            />
            <Line
              className={isLit ? "stroke-brand" : undefined}
              d={`M${left + 17} 312v56M${left} 340h34M${left - 5} 374h44`}
            />
            <Line
              className={dark}
              d={`M${left - 6} 500v-60a23 23 0 0 1 46 0v60Z`}
            />
          </g>
        );
      })}
    </g>
  );
}

function ClockTower() {
  return (
    <>
      <Box x={676} y={70} width={88} height={170} className={wall} />
      <Line className={dark} d="M664 70 720 8 776 70Z" />
      <Line d="M720 8V0" />
      <Line d="M676 128h88M676 134h88" />
      <circle pathLength="1" className={solid} cx="720" cy="99" r="21" />
      <Line className="stroke-brand" d="M720 99V86M720 99l9 5" />
      <Line className={dark} d="M704 200v-36a16 16 0 0 1 32 0v36Z" />
    </>
  );
}

function FrontHall() {
  return (
    <>
      <Box x={556} y={240} width={328} height={260} className={wall} />
      <Line className={dark} d="M536 240 720 164 904 240Z" />
      <Line d="M578 230 720 182 862 230Z" />
      <Box x={546} y={240} width={348} height={16} className={wall} />

      {/* Windows between the columns. The middle gap is for the door. */}
      {[601, 652.2, 754.6, 805.8].map((left) => (
        <g key={left}>
          <Box x={left} y={290} width={26} height={50} className={lit} />
          <Box x={left} y={380} width={26} height={60} className={dark} />
        </g>
      ))}

      {[584, 635.2, 686.4, 737.6, 788.8, 840].map((left) => (
        <g key={left}>
          <Box x={left - 1} y={268} width={16} height={214} className={solid} />
          <Box x={left - 6} y={258} width={26} height={10} className={solid} />
        </g>
      ))}

      <Line className={lit} d="M700 482v-74a20 20 0 0 1 40 0v74Z" />
      <Line className="stroke-brand" d="M720 388v94" />
      <Box x={560} y={482} width={320} height={8} className={solid} />
      <Box x={544} y={490} width={352} height={10} className={solid} />
    </>
  );
}

export default function SchoolBuilding() {
  return (
    <svg
      viewBox="0 0 1440 540"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      // Narrow screens see the middle of the drawing, so the lines stay clear.
      className="school-building w-[clamp(860px,100vw,1440px)] shrink-0 overflow-visible fill-none stroke-white"
    >
      <g style={{ "--delay": "0.9s" }}>
        <Tree x={52} size={1} />
        <Tree x={1392} size={1.1} />
      </g>
      <g style={{ "--delay": "0.3s" }}>
        <Wing x={110} />
        <Wing x={880} />
      </g>
      <g style={{ "--delay": "0.6s" }}>
        <ClockTower />
      </g>
      <FrontHall />
      <g style={{ "--delay": "0.9s" }}>
        <Tree x={498} size={0.55} />
        <Tree x={942} size={0.55} />
      </g>
      {/* Wider than the drawing, so the ground reaches the edges of big screens. */}
      <Box x={-2000} y={500} width={5440} height={45} className={dark} />
      <Line d="M640 500 560 540M800 500 880 540" />
    </svg>
  );
}
