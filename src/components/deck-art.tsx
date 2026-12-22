import { decks } from "@/lib/themes";

function Radial({ count, children, ...props }: React.SVGProps<SVGGElement> & { count: number }) {
  return (
    <g {...props}>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / count})`}>
          {children}
        </g>
      ))}
    </g>
  );
}

export function DeckArt({ card = false }: { card?: boolean }) {
  const scene = decks.map((deck) => (
    <use key={deck} className={`art-${deck}`} href={`#ed-${deck.toLowerCase()}-scene`} />
  ));
  return (
    <svg
      className={card ? "deck-back" : "deck-scene"}
      aria-hidden="true"
      viewBox={card ? "0 0 300 420" : "-228 -122 456 296"}
    >
      <defs>
        <g id="ed-spark">
          <path
            fill="currentColor"
            d="M0-10C.8-2 1.8-1 7 0 1.8 1 .8 2 0 10-.8 2-1.8 1-7 0-1.8-1-.8-2 0-10Z"
          />
        </g>
        <g id="ed-rosette" fill="none" stroke="currentColor" strokeWidth=".8">
          <Radial count={12}>
            <path d="M0 0C-17-12-7-25 0-31 7-25 17-12 0 0Z" />
            <path d="M0-13V-27" />
            <circle cy="-34" r="1" fill="currentColor" />
          </Radial>
          <circle r="11" />
          <circle r="8" />
          <circle r="3" fill="currentColor" />
        </g>
        <g id="ed-mark">
          <path
            d="M0-17C-3-10-15-5-15 3a7.5 7.5 0 0 0 14 4q-1 6-6 10H7Q2 13 1 7a7.5 7.5 0 0 0 14-4C15-5 3-10 0-17Z"
            fill="currentColor"
          />
          <g fill="none" stroke="var(--coat)" strokeWidth="1.2">
            <path d="M0 11V-8M0 6C-4-1-11 1-10 5q1 4 5 1M0 6C4-1 11 1 10 5q-1 4-5 1" />
            <path d="M0 2q-1-5-5-6M0 2q1-5 5-6" />
          </g>
        </g>
        <linearGradient id="ed-gilt" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#b47e37" />
          <stop offset=".25" stopColor="#ffe4a0" />
          <stop offset=".46" stopColor="#daa653" />
          <stop offset=".68" stopColor="#ffedb9" />
          <stop offset="1" stopColor="#b8782b" />
        </linearGradient>
        <linearGradient id="ed-silk" x1="0" y1="1" x2=".95" y2="0">
          <stop stopColor="#ff518b" />
          <stop offset=".25" stopColor="#ff9a6f" />
          <stop offset=".48" stopColor="#f8eeaf" />
          <stop offset=".68" stopColor="#5af8ec" />
          <stop offset="1" stopColor="#838bff" />
        </linearGradient>
        <pattern
          id="ed-engrave"
          width="3"
          height="3"
          patternTransform="rotate(32)"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0V3" stroke="#63202a" strokeWidth="1.15" />
        </pattern>
        <pattern id="ed-brocade" width="16" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 10 8 0l8 10-8 10Z" fill="none" stroke="#f6c784" strokeWidth=".7" />
          <path d="m8 6 2 4-2 4-2-4Z" fill="#ecb470" />
        </pattern>
        <pattern id="ed-woven" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="m0 6 6-6 6 6-6 6Z" fill="none" stroke="currentColor" strokeWidth=".6" />
          <circle cx="6" cy="6" r="1.25" fill="currentColor" />
        </pattern>
        <g id="ed-scroll" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
          <path d="M0 0C23-4 23-38 53-35 77-33 78-6 61-5 43-3 43-25 55-24 65-23 62-13 57-15M14-7C36-6 32-26 42-31M1 0C38-1 36 15 64 13 94 10 79-31 118-29M80 0C85-12 98-16 108-10 119-3 110 8 104 5 98 3 102-4 105-1" />
          <path
            fill="currentColor"
            stroke="none"
            d="M19-8C36-20 23-40 45-45 38-41 41-35 33-29 37-41 31-23 30-20Q26-11 19-8M34-3C41-6 35-20 44-23 41-8 52-7 54-3 47-5 46-2 43-4L50 2Q41-3 34-3M65 7C96-7 66-59 110-48 103-45 104-42 94-42 98-39 95-35 89-32 84-23 83 7 65 7M10-7C20-18 6-24 30-38 20-26 29-20 10-7M21 3C48 7 45 30 73 17 42 21 55 5 21 3"
          />
          <circle cx="57" cy="-15" r="2" fill="currentColor" />
          <circle cx="73" cy="2" r="1.8" fill="currentColor" />
          <circle cx="94" cy="-22" r="2.5" />
          <path d="M22 1q48 23 62-2 14-26 34-24" />
        </g>
        <g id="ed-royal-bg" color="#e8b26a" fill="none" stroke="currentColor">
          <g strokeWidth=".65">
            <Radial count={44} opacity=".8">
              <ellipse rx="23" ry="113" />
              <path d="M0-129v24M-2-122l2-5 2 5-2 6Z" fill="currentColor" stroke="none" />
            </Radial>
            <circle r="111" />
            <circle r="115" />
            <circle r="92" />
            <circle r="88" strokeDasharray="1 3" strokeWidth="2.4" />
            <circle r="85" />
          </g>
          <g stroke="none">
            <g id="ed-royal-wing">
              <use href="#ed-scroll" transform="translate(78 -65) scale(1.29)" />
              <use href="#ed-scroll" transform="translate(98 -12) scale(1.19)" />
              <use href="#ed-scroll" transform="translate(98 -5) scale(1.35 -1.35)" />
              <use href="#ed-scroll" transform="translate(72 62) scale(1.55 -1.55)" />
              <use href="#ed-rosette" transform="translate(202 -9) scale(.64)" />
              <use href="#ed-rosette" transform="translate(155 76) scale(.42)" />
              <use href="#ed-spark" transform="translate(152 -56) scale(.7)" />
            </g>
            <use href="#ed-royal-wing" transform="scale(-1 1)" />
          </g>
        </g>
        <g
          id="ed-king"
          transform="translate(-116 -113)"
          stroke="#491725"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            fill="#481729"
            d="M83 47Q145 21 160 60C190 64 171 105 190 118C196 123 206 115 203 107Q213 118 201 131Q221 128 221 151L182 165 114 143Z"
          />
          <path fill="#a63739" d="M1 237Q12 184 70 161L122 125Q209 143 242 221L244 246Z" />
          <path fill="url(#ed-brocade)" d="M1 237Q12 184 70 161L122 125Q209 143 242 221L244 246Z" />
          <path fill="url(#ed-gilt)" d="M130 125Q206 133 244 206L212 240Q184 159 88 167Z" />
          <path fill="#5c1929" d="M129 132Q200 139 234 205L218 223Q187 156 103 162Z" />
          <g fill="#eac379">
            <path d="m137 136 7 12-15 6-7-13Zm29 12 4 13-16 2-4-14Zm27 15-2 15-15-2 2-15Zm19 20-5 13-14-6 5-13Zm13 21-7 11-8-12 5-8Z" />
          </g>
          <path
            fill="#efcf91"
            d="M81 57Q77 67 81 80L64 103 80 106 79 113 86 119 83 130 102 139 126 116 147 91 142 52Z"
          />
          <path
            fill="#fff1d2"
            stroke="none"
            d="M85 62 81 76 89 83 69 102 88 100 84 111Q103 101 105 89L122 71 117 54Z"
          />
          <path
            fill="url(#ed-engrave)"
            stroke="none"
            d="M111 83Q114 92 94 108L108 119 125 82 122 67Z"
          />
          <path fill="#491725" d="M81 77Q93 69 110 80L100 79 105 83Q92 77 81 81Z" />
          <path fill="#fff1d2" d="m85 85 16 1-14 5Z" />
          <path d="M86 86h5l-2 4h-3Z" />
          <path
            fill="none"
            strokeWidth="1.2"
            d="M90 95 103 89M77 101l5-3 4 3M85 67l20-4M87 71l23-4"
          />
          <path fill="#491725" d="M117 57Q111 71 121 88L113 110 104 133Q146 139 148 79L135 49Z" />
          <path fill="#eabd77" d="M128 91Q144 78 145 94 142 108 129 107L127 99Z" />
          <path fill="none" strokeWidth="1.5" d="M131 97q7-11 9-2l-5 7" />
          <path
            fill="#481729"
            d="M125 95Q127 119 147 123 133 130 150 142Q155 144 162 140 158 153 145 152 142 170 118 167 119 183 94 189 80 196 85 207 64 198 70 176 50 177 59 159 44 159 41 143 59 155 69 127L80 119 94 123 114 115Z"
          />
          <path
            fill="#f3cb86"
            d="M90 110C64 96 65 131 48 118 53 131 68 127 79 117 87 113 93 118 98 126 107 142 132 131 129 118 127 109 118 113 122 119 118 125 111 120 107 115 101 106 96 105 90 110Z"
          />
          <path d="m76 123 6-3 10 3-8 3Z" fill="#f7dbac" strokeWidth="1" />
          <g fill="none" stroke="#f4ce90" strokeWidth="1.6">
            <path d="M74 130Q67 159 47 149M82 130Q79 154 57 155M85 135Q92 156 63 167 74 168 85 161M69 159Q49 175 73 173M96 131Q104 155 83 172 72 182 81 196M88 181Q121 151 105 138M106 162Q127 153 113 137M119 137Q144 152 104 171M116 174Q91 180 89 191M123 129Q136 140 151 145M122 78Q138 42 158 72 170 93 160 119 153 135 178 140M133 77Q143 59 154 83 159 99 148 111 141 120 157 128M157 61Q180 65 176 100T199 124M172 82Q161 126 188 130M169 120Q160 135 196 135M174 139Q202 130 210 141M105 117Q110 126 118 126" />
            <path
              d="M77 132Q77 143 67 150M93 134Q94 154 84 159M118 165Q149 160 135 143M126 79Q140 60 146 71M156 73Q168 91 156 111M184 126Q190 132 201 128"
              strokeWidth=".8"
            />
          </g>
          <g transform="rotate(-8 116 55)">
            <path
              fill="url(#ed-gilt)"
              d="M73 64 60 18 86 37 88 12 106 32 116 8 128 32 147 11 148 37 171 18 160 64Q119 54 73 64Z"
            />
            <path
              fill="#9e2335"
              d="m75 41 8 3-6 6Zm15-14 11 11-8 7Zm26-7 8 16-8 7-8-7Zm25 6-10 12 7 7Zm16 15-8 3 6 6Z"
            />
            <path d="M70 53Q115 42 162 53M72 59Q109 49 160 59" fill="none" strokeWidth="1.4" />
            <g fill="#f8dd98">
              <circle cx="60" cy="18" r="4" />
              <circle cx="88" cy="12" r="4" />
              <circle cx="116" cy="8" r="5" />
              <circle cx="147" cy="11" r="4" />
              <circle cx="171" cy="18" r="4" />
            </g>
            <path fill="#ae3449" d="m116 44 9 6-9 7-9-7Z" />
          </g>
          <path fill="url(#ed-gilt)" d="M45 181 29 141 34 39 48 9 56 41 48 144 56 184Z" />
          <path fill="#fff1cf" d="M48 13 40 137 30 142 35 40Z" strokeWidth="1.5" />
          <path fill="none" strokeWidth="1" d="M40 43 34 127M52 45 46 126" />
          <path fill="url(#ed-gilt)" d="M12 135Q33 129 61 138L54 146 23 143 18 151 9 147Z" />
          <path
            fill="#fff1d2"
            d="M24 153 45 152 49 159 45 164 49 169 44 175 47 179 40 187 26 179 14 174Z"
          />
          <path d="m25 160 20 4m-24 3 23 8m-25-3 20 9" fill="none" strokeWidth="1.5" />
          <path fill="#6a2035" d="M-5 217 14 176 59 191 43 241Z" />
          <path fill="url(#ed-gilt)" d="M4 197 11 178 59 191 54 204Z" />
          <path fill="url(#ed-gilt)" d="m162 158 24 19-72 70H77Z" />
          <path fill="#722238" d="m163 164 15 12-70 68H88Z" />
          <use href="#ed-rosette" transform="translate(162 176) scale(.55)" color="#f4cf90" />
          <use href="#ed-rosette" transform="translate(202 207) scale(.36)" color="#f4cf90" />
        </g>
        <g id="ed-astro-bg" color="#e5c27e" fill="none" stroke="currentColor">
          <g strokeWidth=".75">
            <Radial count={96}>
              <path d="M0-110v6M0-134v3" />
            </Radial>
            <Radial count={24}>
              <path d="M0-119v16M0-96v7" />
              <path d="M0-125l2 5-2 4-2-4Z" fill="currentColor" stroke="none" />
            </Radial>
            <circle r="111" />
            <circle r="101" />
            <circle r="98" />
            <circle r="87" strokeDasharray="2 4" />
            <ellipse rx="213" ry="56" transform="rotate(-20)" />
            <ellipse rx="213" ry="56" transform="rotate(20)" />
            <ellipse rx="232" ry="76" strokeDasharray="1 4" />
            <path
              d="m-226-44 46 12 23-39 26 15 13-38 30-7M93-88l46 32 21-24 43 33 12-36M108 43l16 44 31-20 21 5 31-35M-200 22l44 34 31-20 20 53"
              stroke="#92bbd7"
            />
          </g>
          <g fill="#eac77a" stroke="none">
            <circle cx="-226" cy="-44" r="2" />
            <circle cx="-180" cy="-32" r="3" />
            <circle cx="-157" cy="-71" r="2" />
            <circle cx="-131" cy="-56" r="2" />
            <circle cx="160" cy="-80" r="2.4" />
            <circle cx="203" cy="-47" r="3" />
            <circle cx="156" cy="67" r="2" />
            <circle cx="176" cy="72" r="3" />
            <circle cx="-156" cy="56" r="4" />
            <circle cx="-125" cy="36" r="2" />
            <circle cx="-118" cy="-94" r="2" />
            <use href="#ed-spark" x="139" y="-56" />
            <use href="#ed-spark" x="-142" y="12" />
            <use href="#ed-spark" x="-85" y="-74" />
            <use href="#ed-spark" x="183" y="-7" />
            <use href="#ed-spark" x="108" y="43" />
          </g>
          <g stroke="none" fill="#ffefc6">
            {Array.from({ length: 148 }, (_, i) => (
              <circle
                key={i}
                cx={((i * 173 + 3 * i * i) % 449) - 224}
                cy={((i * 107 + i * i) % 227) - 113}
                r={0.38 + (i % 6) * 0.13}
              />
            ))}
          </g>
          <g transform="translate(-116 -18) rotate(-23)" strokeWidth="1">
            <circle r="13" fill="#20375a" />
            <path d="M-11-6Q-3-1 12-5M-13 0q11 6 26 0M-10 7Q0 11 10 7" />
            <ellipse rx="24" ry="3" fill="none" strokeWidth="2" />
          </g>
          <g transform="translate(134 25)">
            <circle r="8" fill="#20375a" />
            <path d="M2-8A8 8 0 0 0 2 8Q-4 0 2-8" fill="currentColor" />
          </g>
        </g>
        <g id="ed-moon">
          <circle r="84" fill="#101d36" stroke="url(#ed-gilt)" strokeWidth="2" />
          <g fill="none" stroke="#efcf8e" strokeWidth=".65">
            <circle r="79" />
            <circle r="75" strokeDasharray="1 4" strokeWidth="1.7" />
            <Radial count={48}>
              <path d="M0-81v7M0-70l2 15-2 13-2-13Z" opacity=".58" />
            </Radial>
          </g>
          <path
            d="M-31-68C39-99 103-22 60 39 40 70 3 81-31 66 8 63 12 38 6 27 3 23-7 23-5 16L-1 12-7 9-5 3-17-1-2-21Q0-60-31-68Z"
            fill="url(#ed-gilt)"
            stroke="#0f1f38"
            strokeWidth="2.4"
          />
          <path
            d="M-23-67Q66-53 53 24 48 53-4 69 36 42 21 23 8 7 11-2 24-37-23-67Z"
            fill="#d58a45"
            opacity=".45"
          />
          <g fill="none" stroke="#493432" strokeLinecap="round">
            <path
              d="M-20-67Q47-60 53-8 59 56-15 69M-6-69Q66-55 61 10 58 47 12 64M16-67Q63-50 67-8M-10-66Q35-52 40-6M41 3Q40 50-7 67M0-62Q44-44 46-6M47 6Q43 48 8 63"
              strokeWidth="1"
            />
            <path
              d="M1-24Q14-29 26-19M1-20Q11-26 20-21M3-14Q10-6 21-14M5-12l-2 3M9-11 8-7M14-11v4M17-12l2 3M-13-2Q-8-2-5-5M-3 3Q1-2 5 2M-4 9Q1 8 7 10M1 12 7 10"
              strokeWidth="1.6"
            />
            <path
              d="M6-4Q16-5 20 0M9-3Q15-2 17 2M10 1l4 4M10 6l3 3M20 2Q32 17 22 32M23 1Q39 20 24 38M17 7Q30 20 20 33M13 18Q25 23 14 35M3 19l9 1M9-31Q23-32 31-23M11-34Q18-36 25-32M10 44Q3 59-10 64"
              strokeWidth="1.1"
            />
          </g>
          <path
            fill="#13243c"
            d="M0-25Q11-32 26-19 12-24 0-22ZM1-15Q13-8 23-17 13-4 1-15ZM-4 8l4-2 9 4-10-1Z"
          />
          <circle cx="26" cy="-8" r="2.1" fill="#4d2b2c" />
          <g transform="translate(-41 -6)" color="#f7d99b" stroke="#f7d99b">
            <Radial count={12}>
              <path d="M0-16v-10" strokeWidth=".8" />
            </Radial>
            <circle r="14" fill="#111f36" />
            <use href="#ed-spark" transform="scale(1.7)" stroke="none" />
            <circle r="3" fill="#101b31" />
          </g>
          <g color="#f9de9d">
            <use href="#ed-spark" x="-19" y="26" />
            <use href="#ed-spark" x="-20" y="-40" />
            <use href="#ed-spark" transform="translate(-42 38) scale(.5)" />
          </g>
          <g fill="#f3d9a6">
            <circle cx="-29" cy="-27" r="1.5" />
            <circle cx="-14" cy="47" r="1.6" />
            <circle cx="-56" cy="-33" r="1.6" />
            <circle cx="-34" cy="20" r="1.5" />
            <circle cx="-35" cy="52" r="2.1" />
          </g>
        </g>
        <g id="ed-leaf">
          <path
            d="M0 0Q-16-29 6-60C12-37 23-22 0 0Z"
            fill="currentColor"
            stroke="#11392e"
            strokeWidth="1.2"
          />
          <path
            d="M0 3Q5-27 6-56M2-11Q-6-16-5-33M3-22Q-3-31 1-44M2-15Q14-26 10-38M3-7Q13-18 13-27"
            fill="none"
            stroke="#15372c"
            strokeWidth="1.1"
          />
          <path
            d="M-1-3Q-12-29 4-55M4-10Q8-20 6-27"
            stroke="#fbebae"
            fill="none"
            strokeWidth=".85"
          />
        </g>
        <g id="ed-blossom">
          <Radial count={7}>
            <path
              d="M0 1C-5-16-23-19-12-33L-7-32Q0-45 8-34Q19-38 16-27Q16-18 0 1"
              fill="currentColor"
              stroke="#632d31"
              strokeWidth="1.3"
            />
            <path
              d="M-1-5Q-4-21-9-27M-1-8Q1-17 0-31M2-7Q4-20 10-29M-3-10l-6-10"
              fill="none"
              stroke="#a94d41"
              strokeWidth="1.05"
            />
          </Radial>
          <circle r="11" fill="#48222a" />
          <Radial count={13} fill="#f9c86c">
            <circle cy="-11" r="1.8" />
            <circle cy="-5" r="1" />
          </Radial>
          <circle r="2.5" fill="#fff3b3" />
        </g>
        <g id="ed-botanical-bg">
          <g id="ed-herb">
            <path
              d="M-7 126Q82 117 137-19T230-122M0 115Q170 82 173 18T226-36M92 59Q157 50 215 103M45 96Q90-38 73-98"
              fill="none"
              stroke="#b3bf7b"
              strokeWidth="2"
            />
            <g color="#9cad70">
              <use href="#ed-leaf" transform="translate(147 -39) rotate(-21) scale(1.45)" />
              <use href="#ed-leaf" transform="translate(161 -63) rotate(34) scale(1.3)" />
              <use href="#ed-leaf" transform="translate(175 6) rotate(38) scale(1.2)" />
              <use href="#ed-leaf" transform="translate(167 22) rotate(78) scale(1.3)" />
              <use href="#ed-leaf" transform="translate(142 62) rotate(132) scale(1.1)" />
              <use href="#ed-leaf" transform="translate(116 62) rotate(162) scale(1.3)" />
              <use href="#ed-leaf" transform="translate(129 -12) rotate(-30)" />
              <use href="#ed-leaf" transform="translate(74 -66) rotate(26) scale(1.1)" />
            </g>
            <g color="#5e9468">
              <use href="#ed-leaf" transform="translate(138 -14) rotate(60) scale(1.5)" />
              <use href="#ed-leaf" transform="translate(103 30) rotate(72)" />
              <use href="#ed-leaf" transform="translate(173 -5) rotate(-22) scale(1.3)" />
              <use href="#ed-leaf" transform="translate(120 58) rotate(45)" />
              <use href="#ed-leaf" transform="translate(151 66) rotate(-7) scale(1.5)" />
              <use href="#ed-leaf" transform="translate(141 59) rotate(72) scale(1.6)" />
              <use href="#ed-leaf" transform="translate(70 -61) rotate(-25) scale(1.4)" />
            </g>
            <use
              href="#ed-blossom"
              transform="translate(155 -44) rotate(23) scale(.69)"
              color="#ffab93"
            />
            <use
              href="#ed-blossom"
              transform="translate(128 62) rotate(-13) scale(.92)"
              color="#f4b994"
            />
            <use href="#ed-blossom" transform="translate(201 8) scale(.44)" color="#f6dcad" />
            <use href="#ed-blossom" transform="translate(84 -97) scale(.48)" color="#ffd2b1" />
            <use href="#ed-blossom" transform="translate(188 77) scale(.5)" color="#f3d39a" />
            <g color="#fce2a5">
              <use href="#ed-spark" transform="translate(34 -74) scale(.72)" />
              <use href="#ed-spark" transform="translate(128 19) scale(.53)" />
              <use href="#ed-spark" transform="translate(210 -56) scale(.54)" />
            </g>
          </g>
          <use href="#ed-herb" transform="scale(-1 1)" />
          <circle r="93" fill="none" stroke="#e0c782" />
          <circle r="97" fill="none" stroke="#e0c782" strokeDasharray="1 5" strokeWidth="2" />
        </g>
        <g id="ed-moth" fill="none" strokeLinejoin="round" stroke="#102d25" strokeWidth="2">
          <g id="ed-moth-wing">
            <path d="M6-34Q23-70 47-78Q25-72 23-53L5-24" stroke="#f2d594" strokeWidth="1.5" />
            <g stroke="#f1ca71" strokeWidth="1.5">
              <path d="m21-56-2-10m5 7-1-11m4 8 1-11m3 8 2-11m1 9 5-10M25-54l10-4m-7 0 10-5m-8 2 12-7m-6 2 9-7" />
            </g>
            <path
              d="M4-7Q57-15 68 6C89 31 53 44 68 61S95 95 73 97C51 97 55 65 43 62 25 62 12 49 6 24Z"
              fill="#f4b17b"
            />
            <path
              d="M9 5Q38-8 60 8C79 25 50 30 55 53Q77 93 71 91C62 91 61 54 42 55Q17 50 9 5Z"
              fill="#97bea1"
            />
            <path d="M11 20Q20 49 43 55L29 37Q50 44 54 50L49 29Q54 29 62 25L47 20" fill="#234337" />
            <path
              d="M3-24C37-48 59-40 106-77Q117-58 104-31Q109-16 93-4Q92 9 80 13C59 27 27-4 7 20Z"
              fill="#163a31"
              stroke="#eaca91"
            />
            <path
              d="M80 9C60 12 28-7 10 9L11-20C46-42 63-35 104-68Q92-41 81-37L94-38Q85-19 73-19L85-17Q80-4 68-4Z"
              fill="#d3dab0"
            />
            <path
              d="M11-19Q49-44 104-68Q50-27 11-19M10-15Q49-24 84-35Q46-13 10-15M12-10Q45-13 71-15Q51-4 12-10M12-3Q48-4 62 3Q43-1 12 1"
              fill="#64917b"
              strokeWidth="1.25"
            />
            <path
              d="M15-28Q77-52 100-70M14-27Q69-49 90-60M9 1Q32-4 49 0M22 9Q48 0 73 14"
              stroke="#f0bd74"
              strokeWidth="2.3"
            />
            <path
              d="M103-61Q108-44 93-42M98-35Q99-25 87-22M89-15Q90-6 80-4M81 0Q83 8 74 7"
              fill="#ff936d"
              strokeWidth="1"
            />
            <g transform="translate(53 -18) rotate(-28)">
              <ellipse rx="16" ry="13" fill="#e89769" />
              <ellipse rx="12" ry="10" fill="#192f2a" />
              <path d="M-8 2Q-1-8 8-3Q-1-1 3 5Q-3 8-8 2Z" fill="#f8dfa3" stroke="none" />
            </g>
            <g transform="translate(35 23)">
              <circle r="14" fill="#ffe5ae" />
              <circle r="10" fill="#b84a3e" />
              <circle r="6" fill="#203629" />
              <circle cx="-2" cy="-2" r="2.3" fill="#fbf3d1" stroke="none" />
            </g>
            <path
              d="M17 11Q10 25 33 48M61 31Q49 59 78 79M95-51 88-40M78-6 69-2"
              stroke="#ffe29a"
              strokeWidth="1"
            />
            <g fill="#ffe2a1" stroke="none">
              <circle cx="76" cy="-28" r="2.4" />
              <circle cx="73" cy="-8" r="2" />
              <circle cx="81" cy="-45" r="2.6" />
              <circle cx="64" cy="20" r="3" />
              <circle cx="48" cy="44" r="2.5" />
              <circle cx="75" cy="86" r="4.3" />
            </g>
          </g>
          <use href="#ed-moth-wing" transform="scale(-1 1)" />
          <path d="M0-37C-24-26-6 33 0 52 6 33 24-26 0-37Z" fill="#d49a51" />
          <path d="M0-32Q-15-17 0 5 15-17 0-32Z" fill="#f9d693" />
          <path d="M-9 5Q0 13 9 5M-8 12Q0 20 8 12M-6 20Q0 27 6 20M-5 28Q0 34 5 28" />
          <circle cy="-34" r="6" fill="#ffd182" />
          <path d="M0-26V-4" strokeWidth="1.2" />
        </g>
        <g id="ed-prism-bg">
          <g id="ed-ray">
            <path
              d="M66-54 204-115H151L55-64ZM100 47l113 66h-44L76 60ZM130-6l102-18v21L128 11Z"
              fill="#ff6892"
            />
            <path d="M106-26 213-88 159-37ZM82 57l64 47-49-9ZM128 11l100 34-48-2Z" fill="#73e8e4" />
            <g stroke="url(#ed-silk)" strokeWidth="1.4" fill="none">
              <path d="m79-46 144-64M83-42l146-64M86-38l144-62M107-22l116-37M110-16l130-42M112-9l111-37M119-3l112-35M80 50l109 65M92 48l122 73M95 41l126 73M103 35l113 61M109 31l128 61M112 26l124 55M116 22l125 51M117 18l111 42" />
              <path d="m14-81 85-54-9 37 40-28-14 40 58-43" />
            </g>
            <path
              d="m126-42 43-27-15 17 51-16-67 31 16-16ZM116 29l44 16-5 5 64 25-71-21 5-6Z"
              fill="#ffd7a1"
            />
            <use href="#ed-spark" x="146" y="-22" color="#fff4d8" />
            <use href="#ed-spark" x="177" y="23" color="#fff4d8" />
          </g>
          <use href="#ed-ray" transform="scale(-1 1)" />
          <path
            d="M0-120 128 0 0 120-128 0ZM0-115 122 0 0 115-122 0Z"
            fill="none"
            stroke="#52dbec"
            strokeWidth="2"
          />
          <path d="M0-109 117 0 0 109-117 0Z" fill="#291747" stroke="#ff7794" strokeWidth="3" />
        </g>
        <g id="ed-tiger">
          <g id="ed-tiger-half" stroke="#25123c" strokeLinejoin="round" strokeWidth="2">
            <path
              d="M-1-88 43-78 78-96 94-90 98-59 83-33 99-2 86-9 106 29 82 18 98 57 74 47 76 70 46 65 21 91-1 103"
              fill="#231336"
              stroke="#78f8e4"
              strokeWidth="3.5"
            />
            <path d="M43-67 78-93 90-88 94-62 78-35 74-54 51-54Z" fill="url(#ed-silk)" />
            <path d="m57-69 27-16 5 27-10 12-1-20-9 14-1-22Z" fill="#281441" />
            <path
              d="M0-87 42-77 72-51 88-16 72-22 95 11 76 7 90 38 61 38 68 57 42 57 20 85 0 96"
              fill="url(#ed-silk)"
              stroke="none"
            />
            <path
              d="M0-80 17-70 8-82 32-74 41-50 67-36 45-54 44-69 66-52 60-47 78-33 73-25 41-34 25-56 33-32 14-42 26-15 0-33Z"
              fill="#ff6c92"
              stroke="none"
            />
            <path
              d="M0-81 9-64 5-69 0-55M0-46 19-62 14-48 0-27M21-81l17 25-7-21M45-67l-7 15 26 15-15-16M56-64l12 29 17 14-13-24M9-26l23 13-9-24 34 10-19-23-8-15v18L7-63l9 23Z"
              fill="#241339"
              stroke="none"
            />
            <path
              d="M2-24 9-16 25-12 17-28 48-18 37-29 66-26 43-12 37 3 21 7 14 23 10-2Z"
              fill="#231338"
            />
            <path d="m17-8 29-8-10 14-13 1Z" fill="#75ffdd" stroke="#80ffec" strokeWidth="1.5" />
            <path d="m30-13 5-1-3 11-2-2Z" fill="#160d2b" stroke="none" />
            <path
              d="M18 10 40 3 63-17 63-5 81 0 70-12 53 9 23 19 39 15 72 6 80 22 64 16 44 24 65 22 78 39 44 32 52 50 32 47 20 70 0 80V43L22 30Z"
              fill="#29183e"
              stroke="none"
            />
            <path d="M2-20 8-8 17 27 9 42 0 36Z" fill="#ff806c" stroke="none" />
            <path
              d="M0 44 15 29 36 24 49 29 29 32 59 42 39 43 50 56 33 51 24 65 8 61 0 52Z"
              fill="#fff1cd"
            />
            <path d="M0 61 15 67 21 65 11 77 0 81" fill="#4be9e2" stroke="none" />
            <g fill="#251636" stroke="none">
              <circle cx="19" cy="40" r="2" />
              <circle cx="23" cy="50" r="1.7" />
              <circle cx="29" cy="43" r="1.6" />
              <path d="m19 47 65 16-60-12Zm2-6 78-2-73-2Zm7 13 43 23-38-16Z" />
            </g>
            <path
              d="M13-71 21-60 19-70M31 19 58 11 52 16M5 51 22 31 30 30"
              fill="none"
              stroke="#ff4588"
            />
          </g>
          <use href="#ed-tiger-half" transform="scale(-1 1)" />
          <path d="M0 47-18 32l7-6h22l7 6Z" fill="#211538" />
          <path d="M0 39-12 30h24Z" fill="#ff7390" />
          <path d="m0-40 7 10-7 15-7-15Z" fill="#ffb38b" />
          <path d="m0-34 3 5-3 6-3-6Z" fill="#34204c" />
        </g>
        <g id="ed-heritage-scene">
          <use href="#ed-royal-bg" className="ed-detail" />
          <use href="#ed-king" transform="translate(-1 3) scale(.93)" />
        </g>
        <g id="ed-astral-scene">
          <use href="#ed-astro-bg" className="ed-detail" />
          <use href="#ed-moon" />
        </g>
        <g id="ed-botanica-scene">
          <use href="#ed-botanical-bg" className="ed-detail" />
          <use href="#ed-moth" transform="rotate(-9) scale(1.05)" />
        </g>
        <g id="ed-prism-scene">
          <use href="#ed-prism-bg" className="ed-detail" />
          <use href="#ed-tiger" />
        </g>
        <clipPath id="ed-half">
          <path d="M0 0H300V211H0Z" />
        </clipPath>
        <clipPath id="ed-card-art">
          <rect x="17" y="17" width="266" height="386" rx="8" />
        </clipPath>
        <g id="ed-heritage-corner" fill="none" stroke="currentColor">
          <path d="M0 36V12Q12 12 12 0H65M18 4h35M4 17v6" />
          <path d="M3 9Q2 2 9 3Q9 8 3 9M12 12l2-4 2 4-2 3Z" fill="currentColor" stroke="none" />
          <use href="#ed-scroll" transform="translate(22 8) scale(.27 -.27)" />
        </g>
        <g id="ed-astral-corner" fill="none" stroke="currentColor">
          <path d="M0 28V12L12 0h44M4 25V14L14 4h17" />
          <use href="#ed-spark" transform="translate(11 11) scale(.7)" stroke="none" />
        </g>
        <g id="ed-botanica-corner" fill="none" stroke="currentColor" strokeWidth="1.1">
          <path d="M1 43Q0 3 60 2M6 38Q0 16 44 10" />
          <path
            fill="currentColor"
            stroke="none"
            d="M3 27Q2 12 14 7 14 15 3 27M18 11Q28-1 39 3L18 11M20 17Q34 7 43 13L20 17M11 25Q18 14 26 20ZM42 6Q49-1 58 1Z"
          />
          <circle cx="11" cy="5" r="2" />
          <circle cx="5" cy="10" r="2" />
        </g>
        <g id="ed-prism-corner" fill="currentColor">
          <path d="M0 5 6 0h55L34 2H8L0 12Zm0 10 9-10h15L9 8 0 24Zm0 14 18-22L0 41Z" />
        </g>
      </defs>
      {card ? (
        <>
          <rect width="300" height="420" rx="14" fill="var(--on-coat)" />
          <rect x="7" y="7" width="286" height="406" rx="9" fill="var(--coat)" />
          <rect x="12" y="12" width="276" height="396" rx="7" fill="none" stroke="currentColor" />
          <g clipPath="url(#ed-card-art)">
            {[0, 180].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 150 210)`} clipPath="url(#ed-half)">
                <rect width="300" height="210" fill="url(#ed-woven)" opacity=".16" />
                <g transform="translate(150 112) scale(.86)">{scene}</g>
              </g>
            ))}
            <path d="M0 206h300M0 214h300" stroke="currentColor" />
            <path d="M0 210h300" stroke="currentColor" strokeWidth="2" strokeDasharray="1 4" />
            <g transform="translate(150 210)">
              <circle r="33" fill="var(--coat)" stroke="currentColor" strokeWidth="2" />
              <circle
                r="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="1 3"
              />
              <use href="#ed-mark" />
            </g>
          </g>
        </>
      ) : (
        scene
      )}
    </svg>
  );
}
