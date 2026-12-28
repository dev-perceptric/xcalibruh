import type { NetworkId } from "../networks";
import type { Provider } from "./types";
import { x } from "./x";

export const PROVIDERS: Record<NetworkId, Provider> = { x };

export const providerOf = (n: string): Provider | null => PROVIDERS[n as NetworkId] ?? null;

/** Ready to connect: its keys are set. */
export const isReady = (p: Provider) => Boolean(p.oauth?.configured());
