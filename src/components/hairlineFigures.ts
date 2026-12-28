// The figures the app and the homepage use: Hairline (@lucasmarkes/hairline, MIT) with square corners and stepped
// motion, plus three of our own (excalibur, hours, blocks). They live in src/vendor/hairline. Only these are bundled, in
// a file of their own that loads when the first one shows.
import { basket, blocks, branches, cabinet, dish, drawer, excalibur, format, hours, hub, keyboard, laptop, lockers, loupe, padlock, patch, phone, plot, plug, query, rail, relay, riffle, settle, sieve, slow, stack, terminal, terrain, turntable, vault } from "@/vendor/hairline";

export const FIGURES = { basket, branches, cabinet, dish, drawer, excalibur, format, hub, keyboard, laptop, lockers, loupe, padlock, patch, phone, plot, plug, query, rail, relay, riffle, settle, sieve, slow, stack, terminal, terrain, turntable, vault };
export type FigureName = keyof typeof FIGURES;
/** Two that need data of their own (the homepage). */
export { blocks, hours };
