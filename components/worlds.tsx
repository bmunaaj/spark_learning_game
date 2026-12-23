import { useId } from "react"

const palettes = [
  ["#96ffff", "#23c2ec", "#1465bd", "#0c3278"],
  ["#ffce68", "#ff8633", "#df3c1b", "#65204a"],
  ["#c0faff", "#50cdf8", "#3375e2", "#382975"],
  ["#fff28b", "#ffbf43", "#ed6936", "#8d335d"],
  ["#ffc6ff", "#cc78ff", "#863ad8", "#422085"],
  ["#fff7b4", "#ffcf48", "#e78227", "#7e3150"],
  ["#baff9a", "#44df9c", "#158c91", "#143769"],
  ["#91fff6", "#1fc9e7", "#1d6dd0", "#242267"],
  ["#c9d7eb", "#8598b5", "#464865", "#292343"],
  ["#ff9ebc", "#ff4573", "#bd1343", "#421039"],
]

export function World({ index }: { index: number }) {
  const id = useId().replaceAll(":", "")
  const [light, mid, shade, dark] = palettes[index]
  const angle = [0, 14, -12, -19, 17, -8, 9, -16, 9, -19][index]
  return (
    <svg
      viewBox="-92 -92 184 184"
      aria-hidden="true"
      className="world"
      fill="none"
      stroke="#100d29"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <radialGradient id={`${id}p`} cx=".28" cy=".21" r=".84">
          {[light, mid, shade, dark].map((color, i) => (
            <stop key={color} offset={[0, 0.44, 0.8, 1][i]} stopColor={color} />
          ))}
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle r="56" />
        </clipPath>
      </defs>
      <g transform={`rotate(${angle})`}>
        {index === 9 && <Singularity />}
        {index === 2 && <Ice />}
        {index === 8 && <Factory />}
        {index !== 9 && (
          <>
            <circle r="57" fill={`url(#${id}p)`} strokeWidth="4" />
            <g clipPath={`url(#${id}c)`}>
              {index === 0 && <Continents />}
              {index === 1 && <Lava />}
              {index === 2 && (
                <path
                  fill="#a7fdff"
                  stroke="#3e94ec"
                  d="M-56-26L-49 7-32-1-30 14-7-9 10 6 15-3 40 12 47-16 60-1V-56H-60ZM-29 59L-9 30-5 43 12 25 14 34 38 16 45 51Z"
                />
              )}
              {[3, 5, 7].includes(index) && <Bands index={index} />}
              {index === 4 && <Clock />}
              {index === 6 && (
                <path
                  fill="#9ce95b"
                  stroke="#156c69"
                  d="M-61-7Q-54-19-34-16L-4-10 17-19 60-12 53 9 33 8 25 21 17 14 7 40 0 21-14 16-20 27-27 15-54 8ZM-60 31L-29 32-14 47 12 42 28 53-8 65Z"
                />
              )}
              {index === 8 && <Metal />}
              <path
                d="M-52 1A52 52 0 0 1 25-45"
                stroke="#fff"
                strokeOpacity=".43"
                strokeWidth="3.5"
              />
              <path
                d="M-54 21Q-16 57 22 30Q57 9 43-41L65-9 56 42 9 67-41 52Z"
                fill="#130b45"
                opacity=".29"
                stroke="none"
              />
              <path
                d="M-47 24A53 53 0 0 0 47 24"
                stroke={light}
                strokeWidth="2"
                opacity=".42"
              />
              {[-37, -22, 14, 36, -42, 3, 29].map((x, i) => (
                <circle
                  key={x}
                  cx={x}
                  cy={[18, 34, -33, -8, 9, 47, 26][i]}
                  r={(i % 3) + 1}
                  fill={light}
                  opacity=".52"
                  stroke="none"
                />
              ))}
            </g>
          </>
        )}
        {index === 0 && <Headquarters />}
        {index === 1 && <Volcano />}
        {index === 3 && <Rings />}
        {index === 4 && <Gears />}
        {index === 5 && <Medals />}
        {index === 6 && <Citadel />}
        {index === 7 && <Stream />}
      </g>
    </svg>
  )
}

export function Moon() {
  const id = useId().replaceAll(":", "")
  return (
    <svg
      viewBox="-92 -92 184 184"
      aria-hidden="true"
      className="world"
      fill="none"
      stroke="#100d29"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <radialGradient id={`${id}p`} cx=".28" cy=".21" r=".84">
          {["#e7f7ff", "#8fd4ff", "#4b7ad6", "#24356e"].map((color, i) => (
            <stop key={color} offset={[0, 0.44, 0.8, 1][i]} stopColor={color} />
          ))}
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle r="56" />
        </clipPath>
      </defs>
      <circle r="57" fill={`url(#${id}p)`} strokeWidth="4" />
      <g clipPath={`url(#${id}c)`}>
        <circle cx="-18" cy="-10" r="11" fill="#6ea4d8" opacity=".55" />
        <circle cx="16" cy="8" r="16" fill="#5b8fc8" opacity=".45" />
        <circle cx="-6" cy="24" r="8" fill="#7eb0dc" opacity=".5" />
        <path
          d="M-28 6h22M-28 14h16M8-18h18"
          stroke="#d7f3ff"
          strokeWidth="3"
        />
        <path
          d="M-52 1A52 52 0 0 1 25-45"
          stroke="#fff"
          strokeOpacity=".43"
          strokeWidth="3.5"
        />
      </g>
    </svg>
  )
}

export function Vortex() {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="vortex"
      aria-hidden="true"
      fill="currentColor"
    >
      <circle r="82" opacity=".25" />
      <circle
        r="74"
        stroke="currentColor"
        fill="none"
        strokeWidth="12"
        opacity=".85"
      />
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M-66 53Q-104 0-62-51L-75-43Q-60-78-11-80Q-47-72-60-53Q-77-35-80-1L-83-11Q-88 10-66 53" />
          <path d="M-69 38Q-97 0-66-45Q-89 0-63 33L-70 27Z" fill="#f2ffcf" />
          <path d="M-60 28Q-86-35-22-70Q-74-31-60 28" fill="#efff8c" />
          <path d="M-81 46Q-96 27-90-11Q-90 22-81 46" />
          <circle cx="-88" cy="-23" r="2.5" />
          <circle cx="-89" cy="39" r="1.5" />
        </g>
      ))}
    </svg>
  )
}

function Continents() {
  return (
    <>
      <path
        fill="#49c943"
        stroke="#0c7862"
        d="M-60-32L-19-40 3-21 1-3-13-1-18 10-32 7-29 17-15 21-9 31-20 37-17 50-28 43-35 26-53 19-62 4ZM0 4L12-9 28-6 36-17 57-19 63 4 52 18 38 23 35 32 22 43 18 35 19 23 4 19Z"
      />
      <path
        stroke="none"
        fill="#b4f84c"
        d="M-57-12L-28-23-7-7-18 5-38 0-30 12-42 11-52 15ZM4 5L14-6 28-3 41-11 51-4 38 8 24 6 18 20 8 16Z"
      />
      <path stroke="#cdfffd" d="M-49 22l15 6m26 12 17-1M-2 31h9m22-9 12-5" />
    </>
  )
}

function Headquarters() {
  return (
    <g>
      <path d="M-42-30V-57M35-32V-66M28-30V-56M-12-40V-77" />
      <path fill="#ff6654" d="M-12-78Q-6-84 7-77L6-66Q-5-72-12-66Z" />
      <path
        fill="#a5c2db"
        d="M-46-19V-43L-32-48-26-20M21-26L24-49 38-45 43-24Z"
      />
      <path d="M-31-26V-40A28 25 0 0 1 25-40V-25Z" fill="#e3faff" />
      <path d="M-26-35Q-29-59-3-61Q19-60 20-35Z" fill="#22adc5" />
      <path d="M-21-45L-13-55M-14-45L-4-56" stroke="#a2faff" strokeWidth="4" />
      <path fill="#effcff" d="M-49-22L-37-37H32L47-22 38-10-32-7Z" />
      <path fill="#5287ad" d="M-36-26H37L31-18H-28Z" />
      <path fill="#c8dded" d="M-13-5V-31H11V-5Z" />
      <path fill="#152d53" d="M-7-6V-24H5V-6" />
      <path
        fill="#5adf69"
        d="M-54-20Q-54-32-46-29Q-41-37-35-25Q-21-27-22-13L-30-10ZM20-14Q19-26 28-24Q34-34 42-27Q51-27 51-18L37-11Z"
      />
      <path fill="#bbced6" d="M-48-13Q-5-6 45-15L39-8Q2 2-40-6Z" />
    </g>
  )
}

function Lava() {
  return (
    <>
      <path
        d="M-63-7L-28-22-17-8 9-14 25-1 25 15 61 0V-60H-58ZM-57 23L-31 14-27 24 0 17 12 30 25 22 55 32 29 60H-44Z"
        fill="#ac3c29"
        stroke="#7c2941"
      />
      <path
        d="M-55 1L-38-7-33 0-19-3-9 13 5 11 9 29 21 36M31-22L28-3 40 3 56-12M-24 44L-17 31-31 26"
        stroke="#ffcc3f"
        strokeWidth="4"
      />
      {[
        [9, -2, 8],
        [-29, 8, 5],
        [32, 22, 7],
        [-3, 40, 5],
        [-45, -16, 6],
      ].map(([x, y, r]) => (
        <ellipse
          key={x}
          cx={x}
          cy={y}
          rx={r}
          ry={r * 0.62}
          stroke="#ff9934"
          fill="#873034"
        />
      ))}
    </>
  )
}

function Volcano() {
  return (
    <>
      <path
        fill="#964038"
        d="M-49-23L-37-52-17-57 0-23 10-35 20-48 37-44 46-17 18-9 0-24-18-16Z"
      />
      <path
        fill="#ffb128"
        d="M-42-42L-39-54-17-58-7-40-18-45-19-32-29-47ZM11-36L19-50 37-46 42-31 29-39 27-30 23-41Z"
      />
      <path
        fill="#ff692f"
        d="M-35-54Q-55-67-45-71Q-39-73-36-64Q-33-86-24-78Q-20-76-25-65Q-11-75-11-65L-23-56Z"
      />
      <circle cx="-51" cy="-57" r="4" fill="#ff803d" />
      <circle cx="-12" cy="-77" r="3" fill="#ff803d" />
    </>
  )
}

function Ice() {
  return (
    <g fill="#6eeaff" stroke="#162e73">
      {[0, 37, 64, 116, 172, 203, 245, 279, 315, 336].map((r, i) => (
        <g transform={`rotate(${r})`} key={r}>
          <path d={`M-12-47L-10-66 1-${i % 3 ? 73 : 86} 12-58 9-44Z`} />
          <path
            d={`M1-${i % 3 ? 72 : 83}L1-57-9-53-9-65Z`}
            fill="white"
            stroke="none"
          />
          <path d="M2-56L10-59 7-47 1-50Z" fill="#3386e5" stroke="none" />
        </g>
      ))}
    </g>
  )
}

function Bands({ index }: { index: number }) {
  return (
    <>
      {[-40, -22, -12, 14, 34, 47].map((y, i) => (
        <path
          key={y}
          d={`M-62 ${y}q32 15 63 12t62-13`}
          stroke={palettes[index][i % 2 ? 0 : 3]}
          strokeWidth={[9, 5, 3, 12, 4, 3][i]}
          opacity=".43"
        />
      ))}
    </>
  )
}

function Rings() {
  return (
    <>
      <path
        fill="#ec8540"
        d="M-53-19C-151-9-36 49 68 20Q118-2 53-17L55-7C110 14-106 13-55-7Z"
      />
      <path d="M-57-14C-151 24 147 34 57-11" stroke="#ffe596" strokeWidth="5" />
      <path d="M-60-22C-161 10-14 58 74 23" stroke="#ffb34b" />
      <circle cx="72" cy="-14" r="7" fill="#f08145" />
    </>
  )
}

function Clock() {
  return (
    <g stroke="#512185">
      <circle r="43" fill="#7142cc" stroke="#e6a8ff" strokeWidth="5" />
      <circle r="33" fill="#be96ff" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          d="M0-26V-30"
          key={i}
          transform={`rotate(${i * 30})`}
          strokeWidth="4"
        />
      ))}
      <path d="M-18-9L0 0 9-23" strokeWidth="5" />
      <circle r="5" fill="#fff785" />
    </g>
  )
}

function Gears() {
  return (
    <>
      {[
        "translate(-44 -37)",
        "translate(36 -43) scale(.67)",
        "translate(-43 39) scale(.6)",
      ].map((transform) => (
        <g key={transform} transform={transform} fill="#fdad5e">
          <circle
            r="17"
            strokeWidth="9"
            strokeDasharray="7 6"
            stroke="#27154b"
          />
          <circle
            r="16"
            strokeWidth="6"
            strokeDasharray="6 7"
            stroke="#fdad5e"
          />
          <circle r="8" fill="#6f3c9b" />
        </g>
      ))}
    </>
  )
}

function Medals() {
  return (
    <>
      {["#ef9549", "#c9d4e8", "#ffda4a"].map((c, i) => (
        <path
          key={c}
          transform={`translate(0 ${19 - i * 21})`}
          fill={c}
          d="M-43-10L0-27 43-10V1L0 19-43 1ZM-43-10L0 8 43-10M0 8V18"
        />
      ))}
    </>
  )
}

function Citadel() {
  return (
    <>
      {[-36, -17, 32, 16, 0].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} ${Math.abs(x) * 0.6 - 12}) scale(1 ${i === 4 ? 1.32 : 0.94})`}
        >
          <path fill="#a9ffe0" d="M-9 0V-36L0-55 9-36V0Z" />
          <path fill="#169884" d="M0-54V-36H9L0-54-10-36H0M-2-28H3V-12H-2Z" />
        </g>
      ))}
      <path fill="#4db194" d="M-49-7L-24-10 0-6 30-11 47-6 33 3 5 9-28 5Z" />
    </>
  )
}

function Stream() {
  return (
    <>
      <path
        fill="#2ccded"
        d="M-83 4Q-68-21-24-5T48 1Q76-20 84 4Q76-5 58 11Q31 36-19 15T-83 4"
      />
      <path
        d="M-73-1Q-61-12-20 2T59-1M-41 2Q6 27 31 18"
        stroke="#afffff"
        strokeWidth="4"
      />
      <circle cx="-53" cy="-35" r="7" fill="#5eeafa" />
      <circle cx="-66" cy="-20" r="4" fill="#5eeafa" />
      <circle cx="49" cy="-42" r="5" fill="#5eeafa" />
    </>
  )
}

function Metal() {
  return (
    <>
      <path
        fill="#4d5063"
        d="M-57-7H-38L-24 16H11V36L30 50 8 61-42 53ZM11-58V-30L34-11 60-13V-58Z"
      />
      <path
        d="M-65 6H-36L-28 21H1V48M22-56V-36L38-20H66"
        stroke="#fc8640"
        strokeWidth="5"
      />
      <circle r="25" fill="#818298" />
      <circle r="18" fill="#39354c" />
      <circle r="11" fill="#ff9f37" />
      <path stroke="#ffe76c" strokeWidth="5" d="M-7 1Q-7-8 3-7" />
    </>
  )
}

function Factory() {
  return (
    <>
      {[-35, -8, 28].map((x, i) => (
        <g transform={`translate(${x} ${i === 1 ? -68 : -56})`} key={x}>
          <path fill="#696579" d="M-8 28V0H8V28Z" />
          <path fill="#ed7444" d="M-10 0H10V8H-10Z" />
          <path
            fill="#b5abcc"
            d="M-5-4Q-18-8-11-15Q-17-23-7-24Q3-31 7-21Q16-18 7-10L3-4Z"
          />
        </g>
      ))}
      <path
        d="M-47-24L-71-8V12H-50M43-29L72-14V7L52 12"
        stroke="#251b3f"
        strokeWidth="15"
      />
      <path
        d="M-47-24L-71-8V12H-50M43-29L72-14V7L52 12"
        stroke="#c17844"
        strokeWidth="9"
      />
    </>
  )
}

function Singularity() {
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${40 * i})`}
          fill="#fc315c"
          d="M-24-42Q-7-73 40-62L22-58 54-51Q23-56 8-35Z"
        />
      ))}
      <circle r="53" fill="#fa3a61" stroke="#a01652" strokeWidth="6" />
      <circle r="45" fill="#10081e" stroke="#ffac64" strokeWidth="5" />
      <path
        d="M-49-12C-141 0-48 31 42 17Q122 3 49-10C113 10-108 16-49-12"
        fill="#ff4c52"
        stroke="#c9245b"
      />
      <path d="M-64-6C-113 16 87 19 71-1" stroke="#ffcc78" strokeWidth="4" />
      <path
        d="M-29-20L-6-12Q-25 2-29-20M29-20L6-12Q25 2 29-20"
        fill="#ff3150"
        stroke="#ff3150"
      />
    </>
  )
}
