import { file, lateCopy, type Case } from "./story";
import { time } from "./station";
import { Ball } from "./Pixel";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
function Cart({
  x,
  y,
  reverse,
  wrong,
}: {
  x: number;
  y: number;
  reverse: boolean;
  wrong: boolean;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path
        d={
          wrong
            ? "M-44 4L31 1L-8 -94L-98 -119L-86 -42Z"
            : "M-43 1L38-5L119 78L64 111L23 88Z"
        }
        fill="#130f22"
        opacity=".86"
      />
      <g transform={reverse ? "scale(-1 1)" : ""}>
        <g stroke="#190f18" strokeWidth="9">
          <path d="M-38-5V6M26-6V5M-22-21V-9M40-22V-11" />
        </g>
        <g stroke="#c69762" fill="none" strokeWidth="4" strokeLinejoin="round">
          <path d="M-54-68H-44L-34-8L23-7L42-22H-20L-34-8" />
          <path
            d="M-42-56L25-53L48-70L-22-74Z"
            fill="#433040"
            stroke="#ffdc91"
          />
          <path
            d="M-42-56L-35-24L22-23L25-53ZM25-53L48-70L41-40L22-23"
            fill="#443336"
          />
          <path d="M-39-43L23-41L43-56M-37-33L22-32L42-47" strokeWidth="2" />
          {range(6).map((k) => (
            <path
              key={k}
              d={"M" + (k * 10 - 35) + "-54l3 29"}
              strokeWidth="2"
            />
          ))}
          <path d="M-55-68L-34-86" stroke="#ff7135" strokeWidth="7" />
        </g>
      </g>
    </g>
  );
}
export function Lot({ item, i, t }: { item: Case; i: number; t: number }) {
  const k = item.k,
    show = i >= 3,
    screen = show && (k === 5 || (k === 6 && i < 5)),
    duplicate = k === 0 || (k === 6 && i === 5);
  const dim =
    i === 4 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const next = file(t, 1);
  return (
    <div
      className={"program lot" + (i === 5 && lateCopy(t) ? " infrared" : "")}
    >
      <svg
        viewBox="0 0 800 600"
        role="img"
        aria-label={
          [
            "Empty parking bays beneath a sodium lamp.",
            "A cart has crossed the stripe.",
            "Two carts face a yellow ball.",
            item.clue,
            item.clue,
            item.clue,
          ][i]
        }
      >
        <defs>
          <radialGradient id="light" cx=".4" cy=".43" r=".65">
            <stop stopColor={dim ? "#ac653a" : "#dc9041"} />
            <stop offset=".48" stopColor={dim ? "#754133" : "#975136"} />
            <stop offset="1" stopColor="#17152a" />
          </radialGradient>
          <radialGradient id="bulb">
            <stop stopColor="#fff3a4" />
            <stop offset=".26" stopColor="#ffac22" stopOpacity=".68" />
            <stop offset="1" stopColor="#ff8020" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="wire"
            width="19"
            height="27"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0L19 27M19 0L0 27"
              stroke="#372537"
              strokeWidth="1.5"
              fill="none"
            />
          </pattern>
          <pattern
            id="gravel"
            width="137"
            height="101"
            patternUnits="userSpaceOnUse"
          >
            {range(113).map((j) => (
              <circle
                key={j}
                cx={(j * 73) % 137}
                cy={(j * j) % 101}
                r={(j % 3) * 0.55}
                fill={j % 2 ? "#151325" : "#ffd97d"}
              />
            ))}
          </pattern>
        </defs>
        <rect width="800" height="600" fill="url(#light)" />
        <path d="M0 0H800V138L0 229Z" fill="#201828" />
        <path d="M0 0H800V55L0 128Z" fill="#0e1021" />
        {range(31).map((j) => (
          <rect
            key={j}
            x={(j * 37) % 800}
            y={65 - ((j * 37) % 800) * 0.05 + (j % 4) * 7}
            width={j % 2 ? 8 : 17}
            height="5"
            fill={j % 4 ? "#87513a" : "#ffd77b"}
          />
        ))}
        <g transform="skewY(-6)">
          {duplicate && (
            <text x="430" y="204" fontSize="53" fill="#ebc275">
              12
            </text>
          )}
          <rect y="137" width="800" height="89" fill="url(#wire)" />
          <path d="M0 137H800M0 222H800" stroke="#94624a" strokeWidth="4" />
          {range(6).map((j) => (
            <rect
              key={j}
              x={j * 158 + 17}
              y="124"
              width="7"
              height="107"
              fill="#191526"
            />
          ))}
          <path d="M0 230H800" stroke="#e6994c" strokeWidth="5" />
          <g fill="#f9d08a" opacity=".78">
            {range(4).map((j) => (
              <path
                key={j}
                d={
                  "M" +
                  (j * 176 + 100) +
                  " 247h7l" +
                  (j * 52 - 117) +
                  " 267h-13Z"
                }
              />
            ))}
            <text x="145" y="308" fontSize="56">
              11
            </text>
            <text x="330" y="308" fontSize="56">
              12
            </text>
            {k >= 4 && !duplicate && (
              <text x="515" y="308" fontSize="56">
                13
              </text>
            )}
          </g>
          <path
            d="M0 571L800 544M0 580L800 553"
            stroke="#e5ae58"
            strokeWidth="3"
          />
          <path
            d="M766 283L689 348L710 362L593 409L571 446L513 457M129 641L166 521L218 478L201 439L206 420"
            stroke="#402534"
            fill="none"
            strokeWidth="3"
          />
        </g>
        <rect width="800" height="600" fill="url(#gravel)" opacity=".29" />
        {k > 0 && !duplicate && show && (
          <path
            d="M357 314V362L412 391L467 362V314M412 315V453"
            fill="none"
            stroke={k > 3 ? "#ffcb68" : "#63302a"}
            strokeWidth="13"
            strokeDasharray="14 1 6 2"
          />
        )}
        {i > 0 && (
          <Cart
            x={[0, 253, 268, 237, 237, 272][i]}
            y={i === 5 ? 451 : 376}
            reverse={false}
            wrong={false}
          />
        )}
        {i >= 2 && (
          <>
            <Cart
              x={i === 5 ? 561 : 609}
              y={i === 5 ? 418 : 332}
              reverse
              wrong={false}
            />
            <Ball x={516} y={432} r={11} />
          </>
        )}
        {show && k === 2 && <Cart x={414} y={398} reverse wrong />}
        {show && k === 3 && (
          <g transform="rotate(-13 410 370)">
            <path fill="#201426" d="M278 357L525 279L548 400L302 449Z" />
            <rect x="351" y="326" width="125" height="81" fill="#ffdc8c" />
            <text x="363" y="355" fill="#281822" fontSize="27">
              PERMIT
            </text>
            <text x="385" y="394" fill="#a6311a" fontSize="38">
              13
            </text>
          </g>
        )}
        {show && k === 4 && (
          <path
            d={"M" + (i === 5 ? "296 393L540 360" : "264 321L586 276")}
            stroke="#1b1320"
            strokeWidth="5"
          />
        )}
        {screen && (
          <g transform="translate(341 298) rotate(-6)">
            <rect width="157" height="122" rx="14" fill="#171629" />
            <rect
              x="10"
              y="8"
              width="136"
              height="92"
              rx="10"
              fill="#acffc4"
              style={{ filter: "drop-shadow(0 0 16px #5bffcb)" }}
            />
            {k === 5 ? (
              <>
                <circle
                  cx="78"
                  cy="54"
                  r="39"
                  stroke="#174837"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  d="M56 33V53L78 63L100 53V33M78 30V85"
                  stroke="#174837"
                  strokeWidth="6"
                  fill="none"
                />
              </>
            ) : (
              <>
                <text x="18" y="43" fontSize="23">
                  B01 · MON
                </text>
                <text x="18" y="76" fontSize="26">
                  RECOUNT
                </text>
                <title>{next.date}</title>
              </>
            )}
          </g>
        )}
        <path d="M69 222L145 600H177L80 222" fill="#1e1724" opacity=".68" />
        <path
          d="M70 222V85L192 74"
          stroke="#14111c"
          strokeWidth="11"
          fill="none"
        />
        <circle cx="195" cy="87" r={dim ? 50 : 133} fill="url(#bulb)" />
        <path d="M154 83L174 63H230L245 83" fill="#3b2222" />
        <ellipse cx="199" cy="84" rx="39" ry="9" fill="#fff6ae" />
      </svg>
      <header>
        <span className="camera-id">
          CAM 02 · LOT B{i === 5 && lateCopy(t) ? " · IR" : ""}
        </span>
        <span>{item.date}</span>
      </header>
      <footer>
        LOWER TUESDAY<span>{time(t)} ET</span>
      </footer>
    </div>
  );
}
