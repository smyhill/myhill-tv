import { illustrated, relay, pilot } from "./shorts";
import { useState, useEffect } from "react";
import { episode } from "./episodes";
import { short } from "./station";
import "./pixel.css";
const n = (count: number) => Array.from({ length: count }, (_, i) => i);
export function Ball({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g
      transform={
        "translate(" + x + " " + y + ") scale(" + r / 100 + ") rotate(-14)"
      }
    >
      <circle r="100" fill="#d5de37" />
      <path fill="#a9bd22" d="M-96 28Q18 96 97-24A100 100 0 0 1-96 28" />
      <path
        d="M-99 12Q-8-10 9-99M-17 98Q10 16 97-15"
        stroke="#fffbd1"
        strokeWidth="10"
        fill="none"
      />
    </g>
  );
}
function Park({ night }: { night: boolean }) {
  return (
    <>
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor={night ? "#0c1542" : "#063e43"} />
          <stop offset=".72" stopColor={night ? "#175270" : "#278779"} />
          <stop offset="1" stopColor="#ffb357" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#sky)" />
      {[115, 97, 81].map((r) => (
        <circle
          key={r}
          cx="637"
          cy="183"
          r={r}
          fill={night ? "#fff5c1" : "#ffbd64"}
          opacity={r === 81 ? 1 : 0.09}
        />
      ))}
      {night && <circle cx="665" cy="160" r="72" fill="#102849" />}
      {[
        [447, 108],
        [593, 334],
        [75, 321],
        [750, 96],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          fill="#ffefb9"
          d="M0-11Q2-2 11 0Q2 2 0 11Q-2 2-11 0Q-2-2 0-11"
        />
      ))}
      <path fill="#14524a" d="M0 424Q280 289 800 446V600H0" />
      <path fill="#0b3937" d="M110 600Q420 348 800 334V600" />
      <g fill="#0b3937">
        <path d="M716 365l12-151 14 149" />
        <circle cx="743" cy="235" r="74" />
        <circle cx="688" cy="275" r="55" />
        <circle cx="795" cy="270" r="66" />
      </g>
      <path fill="#072928" d="M0 376Q528 344 764 600H0" />
      <ellipse cx="579" cy="514" rx="85" ry="13" fill="#031d1e" />
      <Ball x={607} y={467} r={50} />
      {night && (
        <g fill="#fff5bf">
          <path
            d="M582 462q7 9 15 0m13 0q7 9 15 0"
            stroke="#284535"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <text x="642" y="417" fontSize="24">
            z
          </text>
          <text x="663" y="394" fontSize="31">
            Z
          </text>
        </g>
      )}
    </>
  );
}
function Bush({ seed }: { seed: number }) {
  return (
    <>
      {n(55).map((k) => {
        const x = ((k * 113 + seed) % 970) - 90,
          y = 464 - ((k * 79) % 365);
        return (
          <g
            key={k}
            transform={
              "translate(" + x + " " + y + ") rotate(" + ((k * 83) % 180) + ")"
            }
          >
            <circle r="67" fill={["#0b4436", "#06342b", "#165d41"][k % 3]} />
            <path
              d="M0 50Q-69 0 0-53Q62-5 0 50"
              fill={["#246945", "#397840", "#115538", "#123d33"][k % 4]}
            />
            <path
              d="M0 50L0-31"
              stroke="#97a54a"
              strokeWidth="3"
              opacity=".5"
            />
          </g>
        );
      })}
    </>
  );
}
function Walk({ i }: { i: number }) {
  return (
    <>
      <Park night={false} />
      <rect y="343" width="800" height="257" fill="#699143" />
      <path d="M0 389L800 343V400L0 577" fill="#385b30" />
      {i !== 1 && (
        <g transform="rotate(-5 400 300)">
          {n(10).map((k) => (
            <path
              key={k}
              transform={"translate(" + (k * 101 - 80) + " 0)"}
              d="M0-30H94V342L0 350Z"
              fill={["#c7824c", "#de995b", "#e5a568"][k % 3]}
            />
          ))}
          <rect y="193" width="800" height="73" fill="#ac6035" />
          <rect y="193" width="800" height="6" fill="#f5c688" />
          {n(8).map((k) => (
            <circle key={k} cx={k * 101 + 63} cy="228" r="6" fill="#6d462b" />
          ))}
        </g>
      )}
      {(i === 1 || i === 6) && (
        <>
          <g transform="translate(495 -65)">
            <Bush seed={8} />
          </g>
          <g transform="translate(-686 -65)">
            <Bush seed={5} />
          </g>
          <path d="M355 342H443L864 600H-172" fill="#ebc782" />
          <path
            d="M295 372L503 385M119 453L686 495"
            stroke="#a47748"
            strokeWidth="6"
          />
          <path
            d="M220-20Q320 442 856 421"
            fill="none"
            stroke="#712d25"
            strokeWidth="29"
          />
          <path
            d="M211-20Q312 436 856 414"
            fill="none"
            stroke="#fe6435"
            strokeWidth="22"
          />
        </>
      )}
      {i > 1 && i < 6 && (
        <>
          <ellipse cx="425" cy="466" rx="233" ry="34" fill="#143829" />
          {i !== 5 && (
            <Ball x={436} y={i === 4 ? 324 : 405} r={i === 4 ? 151 : 82} />
          )}
          {i === 2 && (
            <>
              <Bush seed={2} />
              <path
                d="M348 431Q383 341 468 392Q391 392 348 431"
                fill="#e7ee4a"
              />
              <path d="M397 385L402 397" stroke="#fffcd2" strokeWidth="7" />
            </>
          )}
          {i === 3 && (
            <>
              <g transform="translate(-565 46)">
                <Bush seed={50} />
              </g>
              <g transform="translate(647 0)">
                <Bush seed={0} />
              </g>
              <g transform="translate(0 -269)">
                <Bush seed={12} />
              </g>
            </>
          )}
          {n(170).map((k) => {
            const x = (k * 137) % 800,
              y = 481 + ((k * 47) % 148);
            return (
              <path
                key={k}
                transform={
                  "translate(" +
                  x +
                  " " +
                  y +
                  ") scale(" +
                  ((k % 6) + 3) / 6 +
                  ")"
                }
                d="M0 12Q-11-42-36-56Q0-35 6-6Q9-58 39-79Q19-38 18 12Z"
                fill={["#225837", "#59863b", "#164832", "#88a440"][k % 4]}
              />
            );
          })}
        </>
      )}
      {i === 6 && <Ball x={476} y={476} r={421} />}
    </>
  );
}
export function Pixel({ i, t }: { i: number; t: number }) {
  const ep = episode(t);
  const [broken, mark] = useState<string[]>([]);
  const shot = ep?.frames[i - 1];
  const photo = shot && !broken.includes(shot.path) ? shot : undefined;
  const next = ep?.frames[i]?.path;
  useEffect(() => {
    if (next) {
      const img = new Image();
      img.src = next;
    }
  }, [next]);
  const real = ep && ep.frames.some((f) => !broken.includes(f.path));
  const art = real || broken.includes(relay.path) ? pilot : illustrated(t);
  const card = i === 0 || i === 7;
  const night = short(t) === "12:00 AM";
  const relayFrame = art === relay && (!card || !night);
  const index = i === 0 ? 0 : i === 7 ? 5 : i - 1;
  const alt = card
    ? night
      ? "A crescent moon and a sleeping tennis ball."
      : art === relay
        ? art.shots[index][1]
        : "A low sun over green hills and a tennis ball."
    : art.shots[index][1];

  return (
    <div className={"program pixel" + (relayFrame && !photo ? " relay" : "")}>
      {photo ? (
        <img
          className="photo"
          src={photo.path}
          alt={photo.alt}
          onError={() => mark((old) => [...old, photo.path])}
        />
      ) : relayFrame ? (
        <div className="atlas" role="img" aria-label={alt}>
          <img
            src={relay.path}
            alt=""
            style={{
              left: -(index % 2) * 100 + "%",
              top: -Math.floor(index / 2) * 100 + "%",
            }}
            onError={() => mark((old) => [...old, relay.path])}
          />
        </div>
      ) : (
        <svg role="img" aria-label={alt} viewBox="0 0 800 600">
          {card ? <Park night={night} /> : <Walk i={i} />}
        </svg>
      )}
      <header>
        {card ? "08　 The Pixel Channel" : "08 · Pixel"}
        {card && <span>{real ? "From PixelCam" : "Illustrated short"}</span>}
      </header>
      {i === 0 && (
        <div className={"title " + (night ? "night" : "")}>
          <small>The</small>
          {night ? "Midnight" : "Sniff"}
          <br />
          <span>{night ? "Shift" : "Report"}</span>
        </div>
      )}
      {i === 7 && (
        <div className="signoff">
          <small>That’s all for this minute</small>
          <strong>{real ? ep.title : art.title}</strong>
        </div>
      )}
      <footer>
        {i === 0
          ? real
            ? ep.title
            : art.title
          : i === 7
            ? "Back to Bethesda weather · CH 03"
            : photo
              ? photo.caption
              : art.shots[index][0]}
      </footer>
    </div>
  );
}
