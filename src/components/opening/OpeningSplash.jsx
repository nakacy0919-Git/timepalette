import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import openingBackground
  from '../../assets/opening/timepalette_opening_background.png';

import timePaletteLogo
  from '../../assets/branding/timepalette_global_adventure_logo.png';

import CinematicGlobe from './CinematicGlobe.jsx';

const OPENING_DURATION = 6500;
const openingParticles = Array.from({length:12},(_,i)=>({x:5+(i*37%90),y:8+(i*23%82),delay:(i%9)*.19,size:i%5===0?5:2,tone:i%3===0?'#ffe3a0':i%3===1?'#9ceaff':'#fff7db'}));
const routePaths = ['M 270 380 C 480 230 650 260 790 330 S 1110 500 1310 315','M 450 600 C 650 430 900 430 1190 620','M 790 330 C 900 190 1120 200 1290 350'];

const cityPoints = [
  {
    city: 'TOKYO',
    top: '35%',
    left: '79%',
    delay: '1.4s',
  },
  {
    city: 'SYDNEY',
    top: '70%',
    left: '82%',
    delay: '1.8s',
  },
  {
    city: 'PARIS',
    top: '30%',
    left: '48%',
    delay: '2.1s',
  },
  {
    city: 'NAIROBI',
    top: '56%',
    left: '54%',
    delay: '2.4s',
  },
  {
    city: 'NEW YORK',
    top: '39%',
    left: '25%',
    delay: '2.7s',
  },
];

export default function OpeningSplash({
  onComplete,
}) {
  const timerRef =
    useRef(null);

  const finishedRef =
    useRef(false);
  const exitTimerRef = useRef(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  const [
    exiting,
    setExiting,
  ] = useState(false);

  const finishOpening = useCallback(() => {
  if (
    finishedRef.current
  ) {
    return;
  }

  finishedRef.current =
    true;

  if (timerRef.current) {
    window.clearTimeout(
      timerRef.current
    );
  }

  setExiting(true);

  exitTimerRef.current = window.setTimeout(
    () => { completeRef.current?.(); },
    700
  );
}, []);

  useEffect(() => {
    const previousOverflow =
      document.body.style
        .overflow;

    document.body.style.overflow =
      'hidden';

    const reducedMotion =
      window.matchMedia?.(
        '(prefers-reduced-motion: reduce)'
      )?.matches;

    timerRef.current =
      window.setTimeout(
        finishOpening,
        reducedMotion
          ? 1200
          : OPENING_DURATION
      );

    return () => {
      document.body.style.overflow =
        previousOverflow;
      window.clearTimeout(exitTimerRef.current);

      if (
        timerRef.current
      ) {
        window.clearTimeout(
          timerRef.current
        );
      }
    };
  }, [finishOpening]);

  return (
    <div
      className={`tp-opening ${
        exiting
          ? 'tp-opening--exit'
          : ''
      }`}
      role="presentation"
    >
      {/* First light: a single golden seam opens the darkness before the existing world reveal. */}
      <div className="tp-opening__first-light" aria-hidden="true">
        <div className="tp-opening__first-black"/>
        <div className="tp-opening__first-bloom"/>
        <div className="tp-opening__first-beam"/>
        <div className="tp-opening__first-core"/>
        <svg className="tp-opening__first-horizon" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid meet">
          <defs><linearGradient id="tp-first-horizon-gold"><stop stopColor="#f5c778" stopOpacity="0"/><stop offset=".32" stopColor="#d9a550" stopOpacity=".6"/><stop offset=".5" stopColor="#fff3cc"/><stop offset=".68" stopColor="#d9a550" stopOpacity=".6"/><stop offset="1" stopColor="#f5c778" stopOpacity="0"/></linearGradient></defs>
          <path d="M30 270Q600 25 1170 270" fill="none" stroke="url(#tp-first-horizon-gold)" strokeWidth="1.5"/>
          <path d="M140 288Q600 80 1060 288" fill="none" stroke="url(#tp-first-horizon-gold)" strokeWidth=".65" opacity=".55"/>
        </svg>
      </div>
      {/* Background */}
      <div
        className="tp-opening__background"
        style={{
          backgroundImage:
            `url(${openingBackground})`,
        }}
      />

      {/* Dark cinematic overlays */}
      <div className="tp-opening__shade" />
      <div className="tp-opening__vignette" />
      <div className="tp-opening__premiere-scene" aria-hidden="true">
        <div className="tp-opening__premiere-space"/>
        <CinematicGlobe className="tp-opening__premiere-globe"/>
        <div className="tp-opening__premiere-flare"/>
        <div className="tp-opening__premiere-caption"><span/> THE WORLD IS WAITING <span/></div>
      </div>

      {/* Cinematic gold frame and original vector navigation instruments */}
      <div className="tp-opening__deluxe-frame" aria-hidden="true">
        <i/><i/><i/><i/>
        <span className="tp-opening__frame-caption">TIMEPALETTE / GLOBAL ADVENTURE</span>
      </div>
      <div className="tp-opening__horizon" aria-hidden="true"/>
      <div className="tp-opening__ultra-space" aria-hidden="true">
        <div className="tp-opening__ultra-nebula"/>
        <div className="tp-opening__ultra-rays"/>
        <div className="tp-opening__ultra-horizon"/>
        <svg className="tp-opening__ultra-orbits" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="tp-ultra-aurora"><stop stopColor="#58d5ff" stopOpacity="0"/><stop offset=".27" stopColor="#7ceaff"/><stop offset=".52" stopColor="#fff4d1"/><stop offset=".76" stopColor="#f8bf5b"/><stop offset="1" stopColor="#f9dc94" stopOpacity="0"/></linearGradient>
            <linearGradient id="tp-ultra-gold"><stop stopColor="#8c5a22"/><stop offset=".24" stopColor="#e3ac54"/><stop offset=".5" stopColor="#fff5c6"/><stop offset=".76" stopColor="#d6a24c"/><stop offset="1" stopColor="#875721"/></linearGradient>
          </defs>
          <g className="tp-opening__ultra-ring" fill="none" stroke="url(#tp-ultra-gold)">
            <ellipse cx="800" cy="427" rx="680" ry="240" transform="rotate(-12 800 427)" strokeWidth="1.3"/>
            <ellipse cx="800" cy="427" rx="665" ry="225" transform="rotate(12 800 427)" strokeWidth=".8" strokeDasharray="3 12"/>
            <ellipse cx="800" cy="427" rx="560" ry="315" transform="rotate(-19 800 427)" strokeWidth=".9"/>
            <ellipse cx="800" cy="427" rx="550" ry="305" transform="rotate(19 800 427)" strokeWidth=".8" opacity=".55"/>
          </g>
          <g className="tp-opening__ultra-stream" fill="none" stroke="url(#tp-ultra-aurora)" strokeLinecap="round">
            <path pathLength="100" d="M-80 710Q260 230 800 425T1680 185" strokeWidth="3.8"/>
            <path pathLength="100" d="M-90 205Q390 650 800 425T1680 675" strokeWidth="2.8"/>
            <path pathLength="100" d="M-30 490Q450 110 800 425T1630 450" strokeWidth="1.7"/>
          </g>
          <g className="tp-opening__ultra-constellation" fill="#fff4cd" stroke="#e5cf9b" strokeWidth=".8">
            {[[105,215],[230,155],[355,82],[505,190],[1240,130],[1390,240],[1510,110],[1200,720],[1450,790],[310,740],[160,650]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}><circle r={i%3===0?3.4:1.6}/>{i%3===0&&<path d="M-9 0H9M0-9V9" strokeWidth=".7"/>}</g>)}
          </g>
        </svg>
      </div>
      <div className="tp-opening__particles" aria-hidden="true">
        {openingParticles.map((p,i)=><i key={i} style={{left:p.x+'%',top:p.y+'%',width:p.size,height:p.size,background:p.tone,'--tp-particle-delay':p.delay+'s'}}/>)}
      </div>
      <svg className="tp-opening__navigation" viewBox="0 0 800 800" aria-hidden="true">
        <defs><linearGradient id="tp-opening-brass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8c6b35"/><stop offset=".28" stopColor="#fbe4a2"/><stop offset=".54" stopColor="#a67b3d"/><stop offset=".78" stopColor="#fff2c4"/><stop offset="1" stopColor="#9b743e"/></linearGradient></defs>
        <g className="tp-opening__dial-outer" fill="none" stroke="url(#tp-opening-brass)">
          <circle cx="400" cy="400" r="352" strokeWidth="1.4"/><circle cx="400" cy="400" r="339" strokeWidth=".8" strokeDasharray="2 9"/><circle cx="400" cy="400" r="319" strokeWidth=".8" opacity=".65"/>
          {Array.from({length:48},(_,i)=><line key={i} x1="400" y1="48" x2="400" y2={i%4===0?67:55} strokeWidth={i%4===0?2:1} transform={'rotate('+i*7.5+' 400 400)'}/>)}
          <path d="M400 25l8 15-8 16-8-16zM400 744l8 16-8 15-8-15zM25 400l15-8 16 8-16 8zM744 400l16-8 15 8-15 8z" fill="#ffdfa0" strokeWidth=".7"/>
        </g>
        <g className="tp-opening__dial-inner" fill="none" stroke="#93ddf9" strokeWidth="1.3">
          <ellipse cx="400" cy="400" rx="305" ry="218" transform="rotate(-26 400 400)" opacity=".48"/><ellipse cx="400" cy="400" rx="305" ry="218" transform="rotate(26 400 400)" opacity=".34"/>
          <circle cx="400" cy="400" r="294" strokeDasharray="96 32 4 28" opacity=".44"/>
          <path d="M75 400h44m562 0h44M400 75v44m0 562v44" stroke="#ffe5a2" strokeWidth="2"/>
        </g>
        <g fill="#ffe7b0" fontSize="13" fontWeight="700" textAnchor="middle" letterSpacing="3"><text x="400" y="18">N</text><text x="400" y="793">S</text><text x="16" y="405">W</text><text x="784" y="405">E</text></g>
      </svg>
      {/* Stars */}
      <div className="tp-opening__stars">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* World route */}
      <svg
        className="tp-opening__routes"
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs><linearGradient id="tp-opening-route-gradient"><stop stopColor="#83e4ff"/><stop offset=".48" stopColor="#fff0bd"/><stop offset="1" stopColor="#edbe65"/></linearGradient></defs>
        {routePaths.map((d,i)=><g key={d}><path className="tp-opening__route-base" d={d}/><path className="tp-opening__route-light" d={d} pathLength="100" style={{'--tp-route-delay':(1.05+i*.23)+'s'}}/></g>)}
      </svg>

      {/* City lights */}
      <div className="tp-opening__cities">
        {cityPoints.map(
          (point) => (
            <div
              key={
                point.city
              }
              className="tp-opening__city"
              style={{
                top:
                  point.top,
                left:
                  point.left,
                animationDelay:
                  point.delay,
              }}
            >
              <span className="tp-opening__city-ring" />
              <span className="tp-opening__city-dot" />

              <span className="tp-opening__city-name">
                {
                  point.city
                }
              </span>
            </div>
          )
        )}
      </div>

      {/* Center glow */}
      <div className="tp-opening__central-glow" />

      {/* Logo */}
      <div className="tp-opening__content">
        <div className="tp-opening__logo-wrap">
          <div className="tp-opening__logo-glow" />
          <div className="tp-opening__logo-aura" aria-hidden="true"/>
          <div className="tp-opening__ultra-halo" aria-hidden="true"/>
          <div className="tp-opening__ultra-logo-shine" aria-hidden="true"/>

          <img
            src={
              timePaletteLogo
            }
            alt="TimePalette"
            decoding="async"
            fetchPriority="high"
            className="tp-opening__logo"
          />

          <div className="tp-opening__orbit tp-opening__orbit--one" />
          <div className="tp-opening__orbit tp-opening__orbit--two" />
        </div>

        <div className="tp-opening__brand-copy">
          <p className="tp-opening__jp">
            世界の冒険学習
          </p>

          <div className="tp-opening__divider" />

          <p className="tp-opening__keywords">
            <span>
              EXPLORE
            </span>

            <i>·</i>

            <span>
              LEARN
            </span>

            <i>·</i>

            <span>
              CONNECT
            </span>
          </p>
        </div>
      </div>

      <div className="tp-opening__ultra-finale" aria-hidden="true"/>
      <div className="tp-opening__premiere-halo" aria-hidden="true"/>
      <div className="tp-opening__premiere-letterbox" aria-hidden="true"><i/><i/></div>
      {/* Start message */}
      <div className="tp-opening__start">
        <span className="tp-opening__start-line" />

        <span>
          WORLD ADVENTURE
          START
        </span>

        <span className="tp-opening__start-line" />
      </div>

      <button
        type="button"
        onClick={
          finishOpening
        }
        className="tp-opening__skip"
      >
        SKIP
        <span>→</span>
      </button>

      <style>{`
        .tp-opening {
          position: fixed;
          inset: 0;
          z-index: 999999;
          overflow: hidden;
          background: #020817;
          opacity: 1;
          transition:
            opacity 0.7s ease,
            visibility 0.7s ease;
        }

        .tp-opening--exit {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }

        .tp-opening__background {
          position: absolute;
          inset: -5%;
          background-position: center;
          background-repeat: no-repeat;
          background-size: cover;

          transform:
            scale(1.14);

          filter:
            brightness(0.2)
            saturate(0.85)
            blur(5px);

          animation:
            tpBackgroundReveal
            6.3s
            cubic-bezier(
              0.22,
              1,
              0.36,
              1
            )
            forwards;
        }

        .tp-opening__shade {
          position: absolute;
          inset: 0;

          background:
            linear-gradient(
              180deg,
              rgba(
                2,
                8,
                23,
                0.78
              )
                0%,
              rgba(
                3,
                20,
                48,
                0.28
              )
                48%,
              rgba(
                2,
                8,
                23,
                0.7
              )
                100%
            );

          animation:
            tpShadeReveal
            6s ease
            forwards;
        }

        .tp-opening__vignette {
          position: absolute;
          inset: 0;

          background:
            radial-gradient(
              circle at center,
              transparent 20%,
              rgba(
                1,
                7,
                20,
                0.18
              )
                55%,
              rgba(
                0,
                3,
                12,
                0.8
              )
                100%
            );
        }

        .tp-opening__central-glow {
          position: absolute;
          left: 50%;
          top: 47%;

          width: min(
            55vw,
            850px
          );

          aspect-ratio: 1;

          transform:
            translate(
              -50%,
              -50%
            );

          border-radius:
            9999px;

          background:
            radial-gradient(
              circle,
              rgba(
                56,
                189,
                248,
                0.22
              )
                0%,
              rgba(
                59,
                130,
                246,
                0.1
              )
                35%,
              transparent
                68%
            );

          opacity: 0;

          animation:
            tpGlow
            2.5s
            1s ease
            forwards;
        }

        .tp-opening__content {
          position: absolute;
          inset: 0;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          padding:
            6vh 6vw
            11vh;

          text-align: center;
        }

        .tp-opening__logo-wrap {
          position: relative;

          width: min(
            760px,
            72vw
          );

          opacity: 0;

          transform:
            scale(0.64)
            translateY(
              20px
            );

          filter:
            blur(15px);

          animation:
            tpLogoReveal
            1.65s
            2.35s
            cubic-bezier(
              0.16,
              1,
              0.3,
              1
            )
            forwards;
        }

        .tp-opening__logo {
          position: relative;
          z-index: 3;

          width: 100%;
          height: auto;

          display: block;

          filter:
            drop-shadow(
              0 12px 35px
              rgba(
                0,
                0,
                0,
                0.45
              )
            );
        }

        .tp-opening__logo-glow {
          position: absolute;
          z-index: 1;

          left: 50%;
          top: 45%;

          width: 92%;
          height: 75%;

          transform:
            translate(
              -50%,
              -50%
            );

          border-radius:
            999px;

          background:
            radial-gradient(
              ellipse,
              rgba(
                96,
                165,
                250,
                0.34
              ),
              rgba(
                14,
                165,
                233,
                0.12
              )
                42%,
              transparent
                72%
            );

          filter:
            blur(20px);
        }

        .tp-opening__orbit {
          position: absolute;
          z-index: 2;

          left: 50%;
          top: 42%;

          width: 73%;
          height: 40%;

          border:
            1px solid
            rgba(
              255,
              255,
              255,
              0.38
            );

          border-radius:
            50%;

          pointer-events:
            none;

          opacity: 0;
        }

        .tp-opening__orbit--one {
          transform:
            translate(
              -50%,
              -50%
            )
            rotate(-9deg);

          animation:
            tpOrbitOne
            2.4s
            3.2s ease
            forwards;
        }

        .tp-opening__orbit--two {
          width: 63%;
          height: 34%;

          transform:
            translate(
              -50%,
              -50%
            )
            rotate(14deg);

          animation:
            tpOrbitTwo
            2.3s
            3.45s ease
            forwards;
        }

        .tp-opening__brand-copy {
          margin-top:
            clamp(
              4px,
              0.5vh,
              10px
            );

          color: white;
        }

        .tp-opening__jp {
          margin: 0;

          opacity: 0;

          font-size:
            clamp(
              15px,
              1.75vw,
              25px
            );

          font-weight: 900;

          letter-spacing:
            0.24em;

          text-shadow:
            0 3px 15px
            rgba(
              0,
              0,
              0,
              0.55
            );

          animation:
            tpCopyUp
            0.9s
            3.65s ease
            forwards;
        }

        .tp-opening__divider {
          width: 0;
          height: 2px;

          margin:
            14px auto
            12px;

          border-radius:
            999px;

          background:
            linear-gradient(
              90deg,
              transparent,
              #38bdf8,
              #fde047,
              #f472b6,
              transparent
            );

          animation:
            tpDivider
            1s
            4s ease
            forwards;
        }

        .tp-opening__keywords {
          display: flex;
          align-items: center;
          justify-content: center;
          gap:
            clamp(
              10px,
              2vw,
              28px
            );

          margin: 0;

          color:
            rgba(
              255,
              255,
              255,
              0.92
            );

          font-size:
            clamp(
              12px,
              1.45vw,
              20px
            );

          font-weight: 800;

          letter-spacing:
            0.2em;
        }

        .tp-opening__keywords span,
        .tp-opening__keywords i {
          opacity: 0;
          transform:
            translateY(
              8px
            );
        }

        .tp-opening__keywords span:nth-child(1) {
          animation:
            tpWordReveal
            0.55s
            4.25s ease
            forwards;
        }

        .tp-opening__keywords i:nth-child(2) {
          animation:
            tpWordReveal
            0.4s
            4.45s ease
            forwards;
        }

        .tp-opening__keywords span:nth-child(3) {
          animation:
            tpWordReveal
            0.55s
            4.6s ease
            forwards;
        }

        .tp-opening__keywords i:nth-child(4) {
          animation:
            tpWordReveal
            0.4s
            4.8s ease
            forwards;
        }

        .tp-opening__keywords span:nth-child(5) {
          animation:
            tpWordReveal
            0.55s
            4.95s ease
            forwards;
        }

        .tp-opening__keywords i {
          font-style: normal;
          color: #facc15;
        }

        .tp-opening__routes {
          position: absolute;
          inset: 0;

          width: 100%;
          height: 100%;

          pointer-events:
            none;

          opacity: 0.75;
        }

        .tp-opening__routes path {
          fill: none;

          stroke:
            rgba(
              125,
              211,
              252,
              0.72
            );

          stroke-width: 2;

          stroke-linecap:
            round;

          stroke-dasharray:
            8 13;

          stroke-dashoffset:
            260;

          filter:
            drop-shadow(
              0 0 8px
              rgba(
                56,
                189,
                248,
                0.65
              )
            );

          animation:
            tpRouteMove
            4.4s
            1.05s ease-out
            forwards;
        }

        .tp-opening__cities {
          position: absolute;
          inset: 0;
        }

        .tp-opening__city {
          position: absolute;

          width: 10px;
          height: 10px;

          opacity: 0;

          animation:
            tpCityReveal
            0.8s ease
            forwards;
        }

        .tp-opening__city-dot {
          position: absolute;
          inset: 2px;

          z-index: 3;

          border-radius:
            50%;

          background: #ffffff;

          box-shadow:
            0 0 8px
              #fff,
            0 0 18px
              #38bdf8,
            0 0 32px
              rgba(
                56,
                189,
                248,
                0.85
              );
        }

        .tp-opening__city-ring {
          position: absolute;
          inset: -8px;

          border:
            1px solid
            rgba(
              125,
              211,
              252,
              0.9
            );

          border-radius:
            50%;

          animation:
            tpPulse
            1.8s ease-out
            infinite;
        }

        .tp-opening__city-name {
          position: absolute;
          top: 16px;
          left: 50%;

          transform:
            translateX(
              -50%
            );

          white-space:
            nowrap;

          color:
            rgba(
              255,
              255,
              255,
              0.78
            );

          font-size:
            9px;

          font-weight: 900;

          letter-spacing:
            0.14em;

          text-shadow:
            0 2px 7px
              rgba(
                0,
                0,
                0,
                0.9
              );
        }

        .tp-opening__stars span {
          position: absolute;

          width: 3px;
          height: 3px;

          border-radius:
            50%;

          background: white;

          box-shadow:
            0 0 12px
              white;

          opacity: 0;

          animation:
            tpStarTwinkle
            2s ease-in-out
            infinite;
        }

        .tp-opening__stars span:nth-child(1) {
          left: 12%;
          top: 16%;
          animation-delay:
            0.4s;
        }

        .tp-opening__stars span:nth-child(2) {
          left: 28%;
          top: 28%;
          animation-delay:
            1.1s;
        }

        .tp-opening__stars span:nth-child(3) {
          left: 48%;
          top: 12%;
          animation-delay:
            0.8s;
        }

        .tp-opening__stars span:nth-child(4) {
          left: 67%;
          top: 23%;
          animation-delay:
            1.6s;
        }

        .tp-opening__stars span:nth-child(5) {
          left: 86%;
          top: 17%;
          animation-delay:
            0.65s;
        }

        .tp-opening__stars span:nth-child(6) {
          left: 76%;
          top: 66%;
          animation-delay:
            1.3s;
        }

        .tp-opening__start {
          position: absolute;
          left: 50%;
          bottom:
            clamp(
              32px,
              5vh,
              62px
            );

          display: flex;
          align-items: center;
          gap: 14px;

          transform:
            translateX(
              -50%
            );

          color:
            rgba(
              255,
              255,
              255,
              0.7
            );

          font-size:
            clamp(
              9px,
              0.85vw,
              12px
            );

          font-weight: 900;

          letter-spacing:
            0.24em;

          white-space:
            nowrap;

          opacity: 0;

          animation:
            tpCopyUp
            0.8s
            5.25s ease
            forwards;
        }

        .tp-opening__start-line {
          width: 36px;
          height: 1px;

          background:
            rgba(
              255,
              255,
              255,
              0.4
            );
        }

        .tp-opening__skip {
          position: absolute;
          z-index: 20;

          right:
            clamp(
              18px,
              3vw,
              44px
            );

          top:
            clamp(
              18px,
              3vh,
              34px
            );

          display: flex;
          align-items: center;
          gap: 8px;

          border:
            1px solid
            rgba(
              255,
              255,
              255,
              0.25
            );

          border-radius:
            999px;

          background:
            rgba(
              2,
              8,
              23,
              0.28
            );

          padding:
            8px 14px;

          color:
            rgba(
              255,
              255,
              255,
              0.72
            );

          font-size: 11px;
          font-weight: 900;
          letter-spacing:
            0.14em;

          backdrop-filter:
            blur(10px);

          cursor: pointer;

          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color
              0.2s ease;
        }

        .tp-opening__skip:hover {
          background:
            rgba(
              255,
              255,
              255,
              0.14
            );

          border-color:
            rgba(
              255,
              255,
              255,
              0.55
            );

          color: white;
        }

        @keyframes tpBackgroundReveal {
          0% {
            transform:
              scale(1.14);

            filter:
              brightness(0.18)
              saturate(0.7)
              blur(6px);
          }

          45% {
            filter:
              brightness(0.48)
              saturate(0.95)
              blur(2px);
          }

          100% {
            transform:
              scale(1);

            filter:
              brightness(0.75)
              saturate(1.05)
              blur(0);
          }
        }

        @keyframes tpShadeReveal {
          0% {
            opacity: 1;
          }

          100% {
            opacity: 0.7;
          }
        }

        @keyframes tpGlow {
          from {
            opacity: 0;
            transform:
              translate(
                -50%,
                -50%
              )
              scale(0.6);
          }

          to {
            opacity: 1;
            transform:
              translate(
                -50%,
                -50%
              )
              scale(1);
          }
        }

        @keyframes tpLogoReveal {
          0% {
            opacity: 0;

            transform:
              scale(0.64)
              translateY(
                20px
              );

            filter:
              blur(15px);
          }

          72% {
            opacity: 1;

            transform:
              scale(1.055)
              translateY(0);

            filter:
              blur(0);
          }

          100% {
            opacity: 1;

            transform:
              scale(1)
              translateY(0);

            filter:
              blur(0);
          }
        }

        @keyframes tpCopyUp {
          from {
            opacity: 0;

            transform:
              translateY(
                10px
              );
          }

          to {
            opacity: 1;

            transform:
              translateY(0);
          }
        }

        @keyframes tpDivider {
          from {
            width: 0;
          }

          to {
            width:
              min(
                320px,
                55vw
              );
          }
        }

        @keyframes tpWordReveal {
          from {
            opacity: 0;

            transform:
              translateY(
                8px
              );
          }

          to {
            opacity: 1;

            transform:
              translateY(0);
          }
        }

        @keyframes tpRouteMove {
          0% {
            stroke-dashoffset:
              260;

            opacity: 0;
          }

          15% {
            opacity: 1;
          }

          100% {
            stroke-dashoffset:
              0;

            opacity: 0.8;
          }
        }

        @keyframes tpCityReveal {
          from {
            opacity: 0;

            transform:
              scale(0.2);
          }

          to {
            opacity: 1;

            transform:
              scale(1);
          }
        }

        @keyframes tpPulse {
          0% {
            opacity: 0.9;

            transform:
              scale(0.45);
          }

          100% {
            opacity: 0;

            transform:
              scale(1.75);
          }
        }

        @keyframes tpStarTwinkle {
          0%,
          100% {
            opacity: 0.15;

            transform:
              scale(0.7);
          }

          50% {
            opacity: 1;

            transform:
              scale(1.5);
          }
        }

        @keyframes tpOrbitOne {
          from {
            opacity: 0;

            transform:
              translate(
                -50%,
                -50%
              )
              rotate(-24deg)
              scale(0.7);
          }

          to {
            opacity: 0.48;

            transform:
              translate(
                -50%,
                -50%
              )
              rotate(-9deg)
              scale(1);
          }
        }

        @keyframes tpOrbitTwo {
          from {
            opacity: 0;

            transform:
              translate(
                -50%,
                -50%
              )
              rotate(30deg)
              scale(0.7);
          }

          to {
            opacity: 0.26;

            transform:
              translate(
                -50%,
                -50%
              )
              rotate(14deg)
              scale(1);
          }
        }

        @media (
          max-width:
          640px
        ) {
          .tp-opening__background {
            background-position:
              center center;
          }

          .tp-opening__logo-wrap {
            width: 92vw;
          }

          .tp-opening__content {
            padding-left:
              4vw;
            padding-right:
              4vw;
          }

          .tp-opening__city:nth-child(2),
          .tp-opening__city:nth-child(4) {
            display: none;
          }

          .tp-opening__routes {
            opacity: 0.48;
          }

          .tp-opening__keywords {
            letter-spacing:
              0.11em;
          }

          .tp-opening__jp {
            letter-spacing:
              0.14em;
          }
        }

        @media (
          prefers-reduced-motion:
          reduce
        ) {
          .tp-opening *,
          .tp-opening *::before,
          .tp-opening *::after {
            animation-duration:
              0.01ms !important;

            animation-delay:
              0ms !important;

            transition-duration:
              0.01ms !important;
          }

          .tp-opening__background {
            filter:
              brightness(0.65);
          }

          .tp-opening__logo-wrap,
          .tp-opening__jp,
          .tp-opening__keywords span,
          .tp-opening__keywords i,
          .tp-opening__start {
            opacity: 1;
          }
        }

        /* Deluxe opening: keep the original art, timing, typography and sequence. */
        .tp-opening{isolation:isolate}
        .tp-opening__background{filter:saturate(1.08) brightness(.8);animation:tpDeluxeBackdrop 6.3s cubic-bezier(.22,1,.36,1) forwards}
        @keyframes tpDeluxeBackdrop{0%{transform:scale(1.12);opacity:.38}45%{opacity:.78}100%{transform:scale(1);opacity:1}}
        .tp-opening__shade{background:linear-gradient(180deg,#020817d9 0%,#03143033 43%,#020817b0 100%)}
        .tp-opening__vignette{background:radial-gradient(ellipse at 50% 44%,transparent 28%,#03102524 55%,#00040ed6 100%)}
        .tp-opening__deluxe-frame{position:absolute;inset:clamp(12px,2vw,34px);pointer-events:none;border:1px solid #edc77a38;z-index:5;animation:tpDeluxeFade 1.3s .2s both}
        .tp-opening__deluxe-frame:before,.tp-opening__deluxe-frame:after{content:'';position:absolute;left:calc(50% - 32px);width:64px;height:2px;background:linear-gradient(90deg,transparent,#f6d38c,transparent)}
        .tp-opening__deluxe-frame:before{top:-1px}.tp-opening__deluxe-frame:after{bottom:-1px}
        .tp-opening__deluxe-frame i{position:absolute;width:clamp(22px,4vw,58px);height:clamp(22px,4vw,58px);border-color:#f1d18e;border-style:solid;border-width:0}
        .tp-opening__deluxe-frame i:nth-child(1){left:-1px;top:-1px;border-top-width:2px;border-left-width:2px}
        .tp-opening__deluxe-frame i:nth-child(2){right:-1px;top:-1px;border-top-width:2px;border-right-width:2px}
        .tp-opening__deluxe-frame i:nth-child(3){left:-1px;bottom:-1px;border-bottom-width:2px;border-left-width:2px}
        .tp-opening__deluxe-frame i:nth-child(4){right:-1px;bottom:-1px;border-bottom-width:2px;border-right-width:2px}
        .tp-opening__frame-caption{position:absolute;top:15px;left:18px;color:#ffe6ac;font-size:clamp(8px,.85vw,12px);font-weight:800;letter-spacing:.19em;text-shadow:0 2px 6px #000}
        .tp-opening__horizon{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,#ffd28a30 0%,#8ed9ff13 28%,transparent 55%),radial-gradient(ellipse at 15% 77%,#c29a4c20,transparent 43%),radial-gradient(ellipse at 85% 12%,#64caff20,transparent 48%);animation:tpDeluxeFade 2.6s .4s both}
        .tp-opening__navigation{position:absolute;left:50%;top:45%;width:min(82vw,92vh,900px);height:auto;transform:translate(-50%,-50%);opacity:.7;pointer-events:none;overflow:visible;animation:tpDeluxeDial 2.8s .65s cubic-bezier(.22,1,.36,1) both}
        .tp-opening__dial-outer,.tp-opening__dial-inner{transform-origin:400px 400px}
        .tp-opening__dial-outer{animation:tpDeluxeRotate 5.5s .5s ease-out both}
        .tp-opening__dial-inner{animation:tpDeluxeReverse 5.5s .5s ease-out both}
        .tp-opening__particles{position:absolute;inset:0;pointer-events:none}
        .tp-opening__particles i{position:absolute;border-radius:50%;opacity:0;box-shadow:0 0 7px #ffdca899;animation:tpDeluxeParticle 4.5s var(--tp-particle-delay) ease-out both}
        .tp-opening__routes{opacity:.9}
        .tp-opening__routes .tp-opening__route-base{stroke:#93d9ff66;stroke-width:1.4;stroke-dasharray:3 9;filter:none;animation:tpDeluxeFade 1.7s .8s both}
        .tp-opening__routes .tp-opening__route-light{stroke:url(#tp-opening-route-gradient);stroke-width:2.5;stroke-dasharray:100;stroke-dashoffset:100;filter:none;animation:tpDeluxeRoute 2.9s var(--tp-route-delay) cubic-bezier(.22,1,.36,1) both}
        .tp-opening__city-dot{background:#fff8d5;box-shadow:0 0 8px #fff,0 0 16px #ffd583,0 0 28px #71d9ff99}
        .tp-opening__city-ring{border-color:#ffdf9c;animation-iteration-count:3}
        .tp-opening__city-name{color:#fff1cd;font-size:clamp(9px,.78vw,12px);letter-spacing:.13em}
        .tp-opening__stars span{animation-iteration-count:3}
        .tp-opening__central-glow{background:radial-gradient(circle,#ffdd983d 0%,#65c9ff24 32%,transparent 68%)}
        .tp-opening__logo-wrap{filter:none;animation:tpDeluxeLogo 1.65s 2.35s cubic-bezier(.16,1,.3,1) forwards}
        .tp-opening__logo{filter:drop-shadow(0 12px 24px #0009)}
        .tp-opening__logo-aura{position:absolute;z-index:1;inset:5% -6%;pointer-events:none;background:radial-gradient(ellipse,#fff4c348 0%,#f6c86b20 28%,#58bbff18 46%,transparent 70%);animation:tpDeluxeAura 1.8s 2.65s both}
        .tp-opening__logo-glow{filter:none}
        .tp-opening__orbit{border-color:#ffe7ac88;box-shadow:0 0 10px #f8cb681f}
        .tp-opening__jp{color:#fff4d7;text-shadow:0 2px 9px #000b,0 0 18px #f7d18c44}
        .tp-opening__divider{background:linear-gradient(90deg,transparent,#76dbff,#fff0ba,#d4a454,transparent);box-shadow:0 0 9px #ffe9b177}
        .tp-opening__keywords{color:#fff9e9}
        .tp-opening__start{bottom:clamp(35px,6vh,74px);color:#ffe7ad;text-shadow:0 2px 8px #000;animation:tpDeluxeStart .8s 5.25s ease forwards}
        .tp-opening__start-line{background:linear-gradient(90deg,transparent,#e7c078,transparent);width:clamp(24px,5vw,75px)}
        .tp-opening__skip{border-color:#e5ca8266;background:#061426a6;color:#fff0c6;backdrop-filter:none;min-height:40px}
        .tp-opening__skip:focus-visible{outline:2px solid #ffe3a1;outline-offset:3px}
        @keyframes tpDeluxeFade{from{opacity:0}to{opacity:1}}
        @keyframes tpDeluxeDial{from{opacity:0;transform:translate(-50%,-50%) scale(.82)}to{opacity:.7;transform:translate(-50%,-50%) scale(1)}}
        @keyframes tpDeluxeRotate{from{transform:rotate(-15deg)}to{transform:rotate(0)}}
        @keyframes tpDeluxeReverse{from{transform:rotate(17deg)}to{transform:rotate(0)}}
        @keyframes tpDeluxeParticle{0%{opacity:0;transform:translateY(12px) scale(.6)}35%{opacity:.8}85%{opacity:.45}100%{opacity:.35;transform:translateY(-22px) scale(1)}}
        @keyframes tpDeluxeRoute{from{opacity:0;stroke-dashoffset:100}20%{opacity:1}to{opacity:.9;stroke-dashoffset:0}}
        @keyframes tpDeluxeLogo{0%{opacity:0;transform:scale(.76) translateY(18px)}72%{opacity:1;transform:scale(1.035)}100%{opacity:1;transform:scale(1)}}
        @keyframes tpDeluxeAura{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
        @keyframes tpDeluxeStart{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
        @media(max-width:640px){.tp-opening__navigation{width:min(108vw,76vh)}.tp-opening__frame-caption{top:12px;left:9px;font-size:8px;letter-spacing:.08em}.tp-opening__skip{min-height:36px;top:22px;right:22px}.tp-opening__particles i:nth-child(n+13){display:none}.tp-opening__start{letter-spacing:.13em;gap:6px}}
        @media(max-height:480px) and (min-width:641px){.tp-opening__logo-wrap{width:min(72vw,100vh,760px)}.tp-opening__content{padding-bottom:13vh}.tp-opening__divider{margin:6px auto}.tp-opening__start{bottom:18px}.tp-opening__jp{font-size:15px}.tp-opening__keywords{font-size:12px}}
        @media(prefers-reduced-motion:reduce){.tp-opening__navigation{transform:translate(-50%,-50%);opacity:.55}.tp-opening__particles{display:none}.tp-opening__start{transform:translateX(-50%)}.tp-opening__background{filter:brightness(.8);opacity:1}.tp-opening__route-light{stroke-dashoffset:0}.tp-opening__city-ring,.tp-opening__stars span{animation:none;opacity:.5}}


        /* Ultra cinematic: theatrical depth and a single soft finale, no video or WebGL. */
        .tp-opening__ultra-space{position:absolute;inset:0;pointer-events:none;overflow:hidden}
        .tp-opening__ultra-nebula{position:absolute;inset:-10%;background:radial-gradient(ellipse at 22% 27%,#24aaff36,transparent 46%),radial-gradient(ellipse at 78% 72%,#d5a14a35,transparent 43%),radial-gradient(ellipse at 50% 44%,#91dfff29,transparent 52%);animation:tpUltraNebula 6.1s ease-out both}
        .tp-opening__ultra-rays{position:absolute;left:50%;top:44%;width:max(100vw,125vh);aspect-ratio:1;background:repeating-conic-gradient(from 8deg,transparent 0deg 14deg,#ffe7ac15 15deg 17deg,transparent 19deg 32deg);mask-image:radial-gradient(circle,transparent 12%,#000 30%,transparent 70%);-webkit-mask-image:radial-gradient(circle,transparent 12%,#000 30%,transparent 70%);animation:tpUltraRays 4.1s 1.65s cubic-bezier(.16,1,.3,1) both}
        .tp-opening__ultra-horizon{position:absolute;left:50%;top:44%;width:145%;height:24%;transform:translate(-50%,-50%);background:radial-gradient(ellipse,#ffedc850 0%,#8fe5ff20 17%,transparent 62%);animation:tpUltraHorizon 2.7s 2.2s ease-out both}
        .tp-opening__ultra-orbits{position:absolute;inset:0;width:100%;height:100%;opacity:.85}
        .tp-opening__ultra-ring{transform-origin:800px 427px;animation:tpUltraRing 3.8s .7s cubic-bezier(.2,1,.3,1) both}
        .tp-opening__ultra-stream path{stroke-dasharray:18 82;stroke-dashoffset:100;animation:tpUltraStream 4s .65s ease-out both}
        .tp-opening__ultra-stream path:nth-child(2){animation-delay:1.05s}
        .tp-opening__ultra-stream path:nth-child(3){animation-delay:1.4s}
        .tp-opening__ultra-constellation{animation:tpDeluxeFade 2.8s .5s both}
        .tp-opening__navigation{width:min(94vw,102vh,1040px);opacity:.82}
        .tp-opening__deluxe-frame{border-color:#edc77a62;box-shadow:inset 0 0 40px #edbb4f0b}
        .tp-opening__deluxe-frame i{border-color:#ffe2a3;filter:drop-shadow(0 0 5px #f0c6787a)}
        .tp-opening__logo-wrap{width:min(840px,76vw);animation:tpUltraLogo 1.65s 2.35s cubic-bezier(.16,1,.3,1) forwards}
        .tp-opening__ultra-halo{position:absolute;z-index:1;left:50%;top:42%;width:112%;height:100%;background:radial-gradient(ellipse,#fff7d345 0%,#f8c55f20 32%,transparent 68%);animation:tpUltraHalo 2s 2.3s both;pointer-events:none}
        .tp-opening__ultra-logo-shine{position:absolute;z-index:4;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 42%,#fff6d31f 47%,#fff8e54a 50%,#fff6d31f 53%,transparent 59%);mask-image:radial-gradient(ellipse,#0009 15%,transparent 70%);-webkit-mask-image:radial-gradient(ellipse,#0009 15%,transparent 70%);animation:tpUltraShine 1.1s 3.08s ease-out both}
        .tp-opening__jp{font-size:clamp(16px,1.9vw,27px);letter-spacing:.28em}
        .tp-opening__divider{height:3px}
        .tp-opening__ultra-finale{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,#ffefd526,transparent 62%),linear-gradient(90deg,transparent,#e8c57a22,transparent);animation:tpUltraFinale 1.15s 5.05s ease-out both}
        .tp-opening__start{z-index:6;color:#fff3ce;font-size:clamp(10px,1vw,15px);text-shadow:0 0 12px #eec574aa,0 2px 7px #000}
        @keyframes tpUltraNebula{from{opacity:.25;transform:scale(1.13) translateY(2%)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes tpUltraRays{from{opacity:0;transform:translate(-50%,-50%) rotate(-15deg) scale(.65)}45%{opacity:.85}to{opacity:.42;transform:translate(-50%,-50%) rotate(4deg) scale(1.12)}}
        @keyframes tpUltraHorizon{from{opacity:0;transform:translate(-50%,-50%) scaleX(.25)}40%{opacity:1}to{opacity:.48;transform:translate(-50%,-50%) scaleX(1)}}
        @keyframes tpUltraRing{from{opacity:0;transform:scale(.72) rotate(-8deg)}to{opacity:.68;transform:scale(1) rotate(0)}}
        @keyframes tpUltraStream{0%{opacity:0;stroke-dashoffset:100}20%{opacity:1}80%{opacity:.85}100%{opacity:0;stroke-dashoffset:-12}}
        @keyframes tpUltraLogo{0%{opacity:0;transform:scale(.58) translateY(24px)}65%{opacity:1;transform:scale(1.075) translateY(0)}100%{opacity:1;transform:scale(1)}}
        @keyframes tpUltraHalo{from{opacity:0;transform:translate(-50%,-50%) scale(.55)}45%{opacity:.95}to{opacity:.6;transform:translate(-50%,-50%) scale(1)}}
        @keyframes tpUltraShine{from{opacity:0;transform:translateX(-48%)}45%{opacity:.9}to{opacity:0;transform:translateX(48%)}}
        @keyframes tpUltraFinale{0%{opacity:0}42%{opacity:.75}100%{opacity:.2}}
        @media(max-width:640px){.tp-opening__logo-wrap{width:92vw}.tp-opening__navigation{width:min(112vw,80vh)}.tp-opening__ultra-orbits{opacity:.46}.tp-opening__ultra-rays{opacity:.35}.tp-opening__jp{letter-spacing:.14em}.tp-opening__frame-caption{max-width:65%}}
        @media(max-height:480px) and (min-width:641px){.tp-opening__logo-wrap{width:min(74vw,100vh,840px)}.tp-opening__jp{font-size:15px}}
        @media(prefers-reduced-motion:reduce){.tp-opening__ultra-space,.tp-opening__ultra-halo,.tp-opening__ultra-logo-shine,.tp-opening__ultra-finale{display:none}.tp-opening__logo-wrap{transform:none;opacity:1}}


        /* FIRST LIGHT — no repeated flashes; reveal the original sequence without extending it. */
        .tp-opening__first-light{position:absolute;inset:0;z-index:15;pointer-events:none;overflow:hidden;isolation:isolate;animation:tpFirstLeave 1.95s linear both}
        .tp-opening__first-black{position:absolute;inset:0;background:#000207;animation:tpFirstDark 1.95s cubic-bezier(.35,0,.3,1) both}
        .tp-opening__first-beam{position:absolute;left:50%;top:44%;width:min(88vw,1250px);height:2px;border-radius:50%;background:linear-gradient(90deg,transparent,#a8792c20 7%,#edbe6a 30%,#fff7dc 50%,#edbe6a 70%,#a8792c20 93%,transparent);box-shadow:0 0 9px #f9d78b80,0 0 24px #e3ac5366;animation:tpFirstBeam 1.65s cubic-bezier(.16,1,.3,1) both}
        .tp-opening__first-core{position:absolute;left:50%;top:44%;width:clamp(28px,9vw,140px);height:clamp(12px,3vw,40px);background:radial-gradient(ellipse,#fff4c8a6, #f3b94c40 22%,transparent 70%);animation:tpFirstCore 1.8s ease-out both}
        .tp-opening__first-bloom{position:absolute;left:50%;top:44%;width:min(105vw,1600px);height:60%;background:radial-gradient(ellipse,#f5d18b24 0%,#b8874520 20%,#3876ad19 40%,transparent 69%);animation:tpFirstBloom 1.95s ease-out both}
        .tp-opening__first-horizon{position:absolute;left:50%;top:44%;width:min(112vw,1600px);height:auto;animation:tpFirstHorizon 1.9s ease-out both}
        @keyframes tpFirstLeave{0%,82%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}
        @keyframes tpFirstDark{0%,32%{opacity:1}62%{opacity:.87}100%{opacity:0}}
        @keyframes tpFirstBeam{0%,13%{opacity:0;transform:translate(-50%,-50%) scaleX(.003)}20%{opacity:.75;transform:translate(-50%,-50%) scaleX(.025)}63%{opacity:1;transform:translate(-50%,-50%) scaleX(.86)}88%{opacity:.8;transform:translate(-50%,-50%) scaleX(1)}100%{opacity:0;transform:translate(-50%,-50%) scaleX(1.04)}}
        @keyframes tpFirstCore{0%,14%{opacity:0;transform:translate(-50%,-50%) scale(.1)}35%{opacity:.8;transform:translate(-50%,-50%) scale(.5)}70%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.25)}}
        @keyframes tpFirstBloom{0%,24%{opacity:0;transform:translate(-50%,-50%) scale(.12)}65%{opacity:.78;transform:translate(-50%,-50%) scale(.85)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.1)}}
        @keyframes tpFirstHorizon{0%,47%{opacity:0;transform:translate(-50%,-50%) scale(.76)}76%{opacity:.72;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.02)}}
        .tp-opening--exit .tp-opening__first-light{animation:none;visibility:hidden}
        @media(prefers-reduced-motion:reduce){.tp-opening__first-light{display:none}}


        /* CELESTIAL PREMIERE: an actual geographic globe emerges from first light,
           then recedes into the existing logo sequence. Finite, composited transitions. */
        .tp-opening__premiere-scene{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;animation:tpPremiereScene 4.25s ease-out both}
        .tp-opening__premiere-space{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#0a3358 0%,#04132b 47%,#00040f 100%);opacity:.88}
        .tp-opening__premiere-globe{position:absolute;left:50%;top:44%;width:min(83vw,90vh,840px);height:auto;animation:tpPremiereGlobe 4.1s cubic-bezier(.2,.7,.22,1) both}
        .tp-opening__premiere-flare{position:absolute;left:50%;top:44%;width:100%;height:46%;background:radial-gradient(ellipse at center,#fff0bd36 0%,#72dfff18 24%,transparent 60%);animation:tpPremiereFlare 3.9s ease-out both}
        .tp-opening__premiere-caption{position:absolute;left:50%;bottom:13%;display:flex;align-items:center;justify-content:center;gap:12px;white-space:nowrap;color:#fff0c1;font:700 clamp(10px,1.15vw,16px)/1.2 Georgia,serif;letter-spacing:.28em;animation:tpPremiereCaption 3.65s ease both}
        .tp-opening__premiere-caption span{width:clamp(15px,5vw,65px);height:1px;background:linear-gradient(90deg,transparent,#f5d48b,transparent)}
        .tp-opening__content{z-index:3}
        .tp-opening__premiere-halo{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse at 50% 43%,transparent 24%,#f9db8812 43%,transparent 70%);animation:tpPremiereHalo 2s 3.1s ease-out both}
        .tp-opening__premiere-letterbox{position:absolute;inset:0;z-index:16;pointer-events:none}
        .tp-opening__premiere-letterbox i{position:absolute;left:0;right:0;height:clamp(12px,5vh,54px);background:#00040b;animation:tpPremiereWidescreen 2.8s ease-out both}
        .tp-opening__premiere-letterbox i:first-child{top:0;transform-origin:top}.tp-opening__premiere-letterbox i:last-child{bottom:0;transform-origin:bottom}
        .tp-opening__logo-wrap{animation:tpUltraLogo 1.55s 2.65s cubic-bezier(.16,1,.3,1) forwards}
        .tp-opening__ultra-logo-shine{animation-delay:3.38s}
        .tp-opening__start{font-weight:900;letter-spacing:.26em}
        @keyframes tpPremiereScene{0%,16%{opacity:0}38%,56%{opacity:1}82%{opacity:.24}100%{opacity:0;visibility:hidden}}
        @keyframes tpPremiereGlobe{0%,17%{opacity:0;transform:translate(-50%,-50%) scale(.5) rotate(-12deg)}43%{opacity:1;transform:translate(-50%,-50%) scale(.88) rotate(-3deg)}65%{opacity:.85;transform:translate(-50%,-50%) scale(1) rotate(0)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.28) rotate(3deg)}}
        @keyframes tpPremiereFlare{0%,20%{opacity:0;transform:translate(-50%,-50%) scale(.4)}46%{opacity:.75;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.3)}}
        @keyframes tpPremiereCaption{0%,46%{opacity:0;transform:translate(-50%,6px)}58%,76%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,0)}}
        @keyframes tpPremiereHalo{0%{opacity:0;transform:scale(.8)}45%{opacity:.8}100%{opacity:.35;transform:scale(1.1)}}
        @keyframes tpPremiereWidescreen{0%,50%{transform:scaleY(1)}100%{transform:scaleY(0)}}
        @media(max-width:640px){.tp-opening__premiere-globe{width:min(104vw,85vh)}.tp-opening__premiere-caption{letter-spacing:.14em}}
        @media(prefers-reduced-motion:reduce){.tp-opening__premiere-scene,.tp-opening__premiere-halo,.tp-opening__premiere-letterbox{display:none}.tp-opening__logo-wrap{animation:none!important;transform:none;opacity:1}}


        /* Smooth radiant premiere — preserve the six-second sequence, but stagger
           the expensive visuals instead of running all the layers together. */
        .tp-opening__premiere-scene{animation:tpSmoothScene 4.5s linear both}
        .tp-opening__premiere-globe{will-change:transform,opacity;backface-visibility:hidden;animation:tpSmoothEarth 4.5s linear both}
        .tp-opening__premiere-flare{animation:tpSmoothFlare 4.1s ease both}
        .tp-opening__background{animation:tpSmoothBackdrop 3s 2.8s ease-out both;filter:brightness(.84) saturate(1.08)}
        .tp-opening__navigation{animation:tpDeluxeDial 1.6s 2.9s ease-out both}
        .tp-opening__dial-outer,.tp-opening__dial-inner,.tp-opening__ultra-ring{animation:none}
        .tp-opening__ultra-space{animation:tpDeluxeFade 1.3s 3.05s both}
        .tp-opening__ultra-nebula,.tp-opening__ultra-rays,.tp-opening__ultra-horizon{animation:none;opacity:.5}
        .tp-opening__ultra-rays{transform:translate(-50%,-50%) scale(1)}
        .tp-opening__ultra-stream path{animation:tpSmoothTrail 2.2s 3.1s ease both;stroke-dasharray:18 82;stroke-dashoffset:15}
        .tp-opening__ultra-stream path:nth-child(2){animation-delay:3.35s}
        .tp-opening__ultra-stream path:nth-child(3){animation-delay:3.55s}
        .tp-opening__routes .tp-opening__route-base{animation:tpDeluxeFade 1s 3.1s both;stroke-dashoffset:0}
        .tp-opening__routes .tp-opening__route-light{stroke-dasharray:none;stroke-dashoffset:0;animation:tpSmoothTrail 2.3s 3.3s ease both}
        .tp-opening__particles i{animation:tpDeluxeParticle 2.8s calc(3s + var(--tp-particle-delay)) ease-out both}
        .tp-opening__city{animation-delay:3.1s!important}
        .tp-opening__city-ring{animation:none;opacity:.5}
        .tp-opening__stars span{animation:none;opacity:.45}
        .tp-opening__logo-wrap{will-change:transform,opacity;backface-visibility:hidden;animation:tpSmoothLogo 1.5s 3s cubic-bezier(.2,.65,.3,1) both}
        .tp-opening__logo{filter:none}
        .tp-opening__divider{width:min(56vw,380px);animation:tpSmoothDivider 1s 4s ease both}
        .tp-opening__ultra-logo-shine{animation-delay:3.65s}
        .tp-opening__premiere-halo{animation:none;opacity:0}
        .tp-opening__central-glow{animation:tpGlow 1.7s 3.15s ease both}
        @keyframes tpSmoothEarth{0%{opacity:0;transform:translate3d(-50%,-50%,0) scale(.84) rotate(-4deg)}15%{opacity:0}35%{opacity:1;transform:translate3d(-50%,-50%,0) scale(.94) rotate(-2deg)}60%{opacity:1;transform:translate3d(-50%,-50%,0) scale(1.01) rotate(0deg)}77%{opacity:.92;transform:translate3d(-50%,-50%,0) scale(1.055) rotate(1deg)}100%{opacity:0;transform:translate3d(-50%,-50%,0) scale(1.105) rotate(2deg)}}
        @keyframes tpSmoothScene{0%,14%{opacity:0}35%,64%{opacity:1}100%{opacity:0;visibility:hidden}}
        @keyframes tpSmoothFlare{0%,15%{opacity:0;transform:translate(-50%,-50%)}45%{opacity:.55;transform:translate(-50%,-50%)}100%{opacity:0;transform:translate(-50%,-50%)}}
        @keyframes tpSmoothBackdrop{from{opacity:.35;transform:scale(1.03)}to{opacity:1;transform:scale(1)}}
        @keyframes tpSmoothTrail{0%{opacity:0}45%{opacity:.65}100%{opacity:.2}}
        @keyframes tpSmoothLogo{from{opacity:0;transform:translate3d(0,12px,0) scale(.86)}to{opacity:1;transform:translate3d(0,0,0) scale(1)}}
        @keyframes tpSmoothDivider{from{opacity:0;transform:scaleX(.1)}to{opacity:1;transform:scaleX(1)}}
        @media(max-width:900px),(max-height:600px){.tp-opening__particles i:nth-child(n+7){display:none}.tp-opening__ultra-rays{display:none}.tp-opening__ultra-stream path:nth-child(3){display:none}}
        @media(prefers-reduced-motion:reduce){.tp-opening__background,.tp-opening__logo-wrap,.tp-opening__divider,.tp-opening__navigation,.tp-opening__central-glow{animation:none!important;transform:none;opacity:1}.tp-opening__navigation,.tp-opening__central-glow{display:none}.tp-opening__premiere-scene{display:none}}

      `}</style>
    </div>
  );
}