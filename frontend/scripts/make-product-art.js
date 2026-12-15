// Generates the 8 product illustrations in one consistent style. Run: node scripts/make-product-art.js
import { writeFileSync } from "node:fs";

const open = (bg, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-label="${label}">
<rect width="400" height="500" fill="${bg}"/>
<ellipse cx="200" cy="452" rx="125" ry="12" fill="#16181D" opacity=".12"/>`;
const seam = (d, c = "#16181D") => `<path d="${d}" fill="none" stroke="${c}" stroke-opacity=".38" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round"/>`;
const fold = (d, o = 0.08) => `<path d="${d}" fill="#16181D" opacity="${o}"/>`;
const light = (d, o = 0.14) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;
const out = "#16181D";

const tee = (name, fill, extra = "", bg = "#C9DAEE") => `${open(bg, name)}
<path d="M148 78 Q200 112 252 78 L334 108 L374 192 L312 218 L292 192 L292 416 Q200 430 108 416 L108 192 L88 218 L26 192 L66 108 Z" fill="${fill}" stroke="${out}" stroke-opacity=".25" stroke-width="2" stroke-linejoin="round"/>
${extra}
${fold("M108 192 L108 416 Q130 420 150 421 L150 200 Z", 0.06)}${fold("M292 192 L292 416 Q270 420 250 421 L250 200 Z", 0.1)}
${fold("M170 300 Q200 330 240 310 L236 320 Q200 345 168 312 Z", 0.07)}${light("M120 120 L160 100 L150 200 L120 200 Z", 0.18)}
<path d="M148 78 Q200 120 252 78 L246 74 Q200 106 154 74 Z" fill="${out}" opacity=".16"/>
${seam("M150 88 Q200 124 250 88")}${seam("M108 196 L108 412")}${seam("M292 196 L292 412")}${seam("M120 402 Q200 414 280 402")}
</svg>`;

const files = {};

files["oversized-tee"] = tee("Oversized white T-shirt", "#FBFBFA");
files["striped-tee"] = tee(
  "Red and white striped T-shirt", "#FBFBFA",
  `<clipPath id="c"><path d="M148 78 Q200 112 252 78 L334 108 L374 192 L312 218 L292 192 L292 416 Q200 430 108 416 L108 192 L88 218 L26 192 L66 108 Z"/></clipPath>
<g clip-path="url(#c)" fill="#D9303E">${Array.from({ length: 9 }, (_, i) => `<rect x="0" y="${100 + i * 42}" width="400" height="16"/>`).join("")}</g>`
);

files["everyday-hoodie"] = `${open("#C9DAEE", "Charcoal hoodie")}
<path d="M148 92 Q200 128 252 92 L322 118 L372 330 L326 340 L298 220 L294 420 Q200 436 106 420 L102 220 L74 340 L28 330 L78 118 Z" fill="#3A3F4A" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
<path d="M140 90 Q150 40 200 38 Q250 40 260 90 Q200 140 140 90 Z" fill="#2E323C" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
<path d="M160 90 Q200 126 240 90 Q236 66 200 62 Q164 66 160 90 Z" fill="#16181D" opacity=".5"/>
<path d="M130 340 Q200 366 270 340 L282 396 Q200 410 118 396 Z" fill="#2E323C" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
${fold("M102 220 L106 420 Q128 424 150 425 L150 230 Z", 0.1)}${fold("M294 220 L298 420 Q276 424 250 425 L250 230 Z", 0.18)}${light("M84 140 L150 112 L150 230 L100 250 Z", 0.1)}
${seam("M102 224 L106 416")}${seam("M298 224 L294 416")}${seam("M110 414 Q200 428 290 414")}${seam("M78 126 L102 226", "#fff")}${seam("M322 126 L298 226", "#fff")}
</svg>`;

files["half-zip"] = `${open("#F2F3F5", "Sky blue half-zip sweatshirt")}
<path d="M150 84 Q200 118 250 84 L322 112 L372 322 L326 332 L298 214 L294 420 Q200 436 106 420 L102 214 L74 332 L28 322 L78 112 Z" fill="#8FB8E6" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
<path d="M150 84 Q200 118 250 84 L254 120 Q200 150 146 120 Z" fill="#7BA7DA" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
<rect x="195" y="108" width="10" height="120" rx="3" fill="#C9CCD3" stroke="${out}" stroke-opacity=".4"/>
<path d="M200 228 l-7 14 h14 z" fill="#16181D" opacity=".6"/>
${fold("M102 214 L106 420 Q128 424 150 425 L150 230 Z", 0.07)}${fold("M294 214 L298 420 Q276 424 250 425 L250 230 Z", 0.13)}${light("M84 140 L150 114 L150 230 L100 250 Z", 0.2)}
<path d="M106 396 Q200 410 294 396 L294 420 Q200 436 106 420 Z" fill="#7BA7DA" opacity=".8"/>
${seam("M102 218 L106 392")}${seam("M298 218 L294 392")}${seam("M110 392 Q200 405 290 392")}
</svg>`;

files["work-jacket"] = `${open("#F2F3F5", "Olive work jacket")}
<path d="M142 78 L200 108 L258 78 L334 106 L376 340 L324 350 L300 214 L296 424 Q200 438 104 424 L100 214 L76 350 L24 340 L66 106 Z" fill="#6B7048" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
<path d="M142 78 L200 108 L258 78 L276 96 L236 150 L200 112 L164 150 L124 96 Z" fill="#5B6040" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
<path d="M200 112 L200 428" stroke="${out}" stroke-opacity=".35" stroke-width="2"/>
${[170, 224, 278, 332].map((y) => `<circle cx="188" cy="${y}" r="5" fill="#3F4329" stroke="${out}" stroke-opacity=".4"/>`).join("")}
<path d="M120 300 H176 V372 H120 Z" fill="#5B6040" stroke="${out}" stroke-opacity=".3" stroke-width="2"/><path d="M224 300 H280 V372 H224 Z" fill="#5B6040" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
${seam("M126 306 H170 V366 H126 Z")}${seam("M230 306 H274 V366 H230 Z")}
${fold("M100 214 L104 424 Q126 428 150 429 L150 230 Z", 0.1)}${fold("M296 214 L300 424 Q276 428 250 429 L250 230 Z", 0.18)}${light("M84 130 L150 106 L150 230 L98 250 Z", 0.12)}
${seam("M100 218 L104 418")}${seam("M300 218 L296 418")}${seam("M110 414 Q200 428 290 414")}
</svg>`;

files["wide-leg-jeans"] = `${open("#C9DAEE", "Indigo wide-leg jeans")}
<path d="M122 52 H278 L292 126 L352 440 H226 L206 190 H194 L174 440 H48 L108 126 Z" fill="#2F4A7A" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
<rect x="122" y="52" width="156" height="22" fill="#27406C" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
${[140, 180, 220, 260].map((x) => `<rect x="${x - 6}" y="52" width="12" height="22" fill="#16181D" opacity=".18"/>`).join("")}
<path d="M200 74 V190" stroke="${out}" stroke-opacity=".4" stroke-width="2"/><path d="M200 74 Q232 82 232 118" fill="none" stroke="${out}" stroke-opacity=".4" stroke-width="2"/>
<circle cx="200" cy="82" r="5" fill="#C9CCD3" stroke="${out}" stroke-opacity=".5"/>
${fold("M226 440 L206 190 L250 140 L300 440 Z", 0.16)}${light("M108 126 L160 100 L130 440 L74 440 Z", 0.1)}${fold("M130 250 Q150 270 130 300 L118 290 Q134 268 118 250 Z", 0.08)}
${seam("M122 80 L84 430")}${seam("M278 80 L316 430")}${seam("M60 428 H168")}${seam("M232 428 H340")}${seam("M174 436 L194 196")}
</svg>`;

files["stitch-cap"] = `${open("#F2F3F5", "Red cap")}
<ellipse cx="200" cy="456" rx="120" ry="12" fill="#16181D" opacity=".12"/>
<path d="M92 300 Q90 140 200 130 Q310 140 308 300 Z" fill="#D9303E" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
<path d="M60 300 Q200 276 340 300 Q360 322 330 340 Q200 372 70 340 Q40 322 60 300 Z" fill="#B3202D" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
<path d="M200 130 V298" stroke="${out}" stroke-opacity=".25" stroke-width="2"/><path d="M146 140 Q140 220 150 296" fill="none" stroke="${out}" stroke-opacity=".25" stroke-width="2"/><path d="M254 140 Q260 220 250 296" fill="none" stroke="${out}" stroke-opacity=".25" stroke-width="2"/>
<circle cx="200" cy="130" r="9" fill="#B3202D" stroke="${out}" stroke-opacity=".3" stroke-width="2"/>
<path d="M172 226 H228" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 11"/>
<clipPath id="crown"><path d="M92 300 Q90 140 200 130 Q310 140 308 300 Z"/></clipPath><g clip-path="url(#crown)">${light("M90 300 Q90 170 150 130 L146 300 Z", 0.2)}${fold("M254 130 Q310 160 310 300 L254 300 Z", 0.16)}</g>
${seam("M72 336 Q200 366 328 336", "#fff")}
</svg>`;

files["canvas-tote"] = `${open("#C9DAEE", "Natural canvas tote bag")}
<path d="M128 176 C128 40 272 40 272 176" fill="none" stroke="#A89878" stroke-width="12" stroke-linecap="round"/>
<path d="M156 176 C156 78 244 78 244 176" fill="none" stroke="#B9A98A" stroke-width="12" stroke-linecap="round"/>
<path d="M82 170 H318 L338 436 Q200 450 62 436 Z" fill="#E6DCC6" stroke="${out}" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>
${fold("M82 170 H120 L112 440 Q86 440 62 436 Z", 0.07)}${fold("M286 170 H318 L338 436 Q312 440 280 441 Z", 0.12)}${light("M130 180 H200 L196 430 L126 430 Z", 0.2)}
<path d="M82 170 H318 V196 H82 Z" fill="#16181D" opacity=".07"/>
${seam("M90 200 H310")}${seam("M70 424 Q200 438 330 424")}${seam("M84 176 L66 430")}${seam("M316 176 L334 430")}
<path d="M168 300 H232" stroke="#D9303E" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 11"/>
</svg>`;

for (const [name, svg] of Object.entries(files)) writeFileSync(new URL(`../public/products/${name}.svg`, import.meta.url), svg);
console.log("wrote", Object.keys(files).length, "images");
