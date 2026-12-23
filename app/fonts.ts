import localFont from "next/font/local";

// Fonturile temei Medilab: Roboto (text), Poppins (titluri), Raleway (meniu). Fișierele sunt în app/fonts,
// ca build-ul să nu depindă de Google Fonts (pe 18.12.2026 a picat acolo). Licențe: SIL Open Font License.
// Fiecare font are două fișiere: latin și latin-ext (ă, ș, ț). Fontul de rezervă (Arial ajustat) vine doar după
// latin-ext; altfel diacriticele ar ieși în Arial.

const roboto = localFont({
  variable: "--font-roboto-latin",
  src: [
    { path: "./fonts/roboto-latin.woff2", weight: "300" },
    { path: "./fonts/roboto-latin.woff2", weight: "400" },
    { path: "./fonts/roboto-latin.woff2", weight: "500" },
    { path: "./fonts/roboto-latin.woff2", weight: "700" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
  adjustFontFallback: false,
});

const robotoExt = localFont({
  variable: "--font-roboto-ext",
  src: [
    { path: "./fonts/roboto-latin-ext.woff2", weight: "300" },
    { path: "./fonts/roboto-latin-ext.woff2", weight: "400" },
    { path: "./fonts/roboto-latin-ext.woff2", weight: "500" },
    { path: "./fonts/roboto-latin-ext.woff2", weight: "700" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF" }],
});

const poppins = localFont({
  variable: "--font-poppins-latin",
  src: [
    { path: "./fonts/poppins-400-latin.woff2", weight: "400" },
    { path: "./fonts/poppins-500-latin.woff2", weight: "500" },
    { path: "./fonts/poppins-600-latin.woff2", weight: "600" },
    { path: "./fonts/poppins-700-latin.woff2", weight: "700" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
  adjustFontFallback: false,
});

const poppinsExt = localFont({
  variable: "--font-poppins-ext",
  src: [
    { path: "./fonts/poppins-400-latin-ext.woff2", weight: "400" },
    { path: "./fonts/poppins-500-latin-ext.woff2", weight: "500" },
    { path: "./fonts/poppins-600-latin-ext.woff2", weight: "600" },
    { path: "./fonts/poppins-700-latin-ext.woff2", weight: "700" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF" }],
});

const raleway = localFont({
  variable: "--font-raleway-latin",
  src: [
    { path: "./fonts/raleway-latin.woff2", weight: "400" },
    { path: "./fonts/raleway-latin.woff2", weight: "500" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
  adjustFontFallback: false,
});

const ralewayExt = localFont({
  variable: "--font-raleway-ext",
  src: [
    { path: "./fonts/raleway-latin-ext.woff2", weight: "400" },
    { path: "./fonts/raleway-latin-ext.woff2", weight: "500" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF" }],
});

export const fontVariables = [roboto, robotoExt, poppins, poppinsExt, raleway, ralewayExt].map((f) => f.variable).join(" ");
