import { siX } from "simple-icons";
import { networkOf, type NetworkId } from "@/lib/networks";
import { Photo } from "./ui";


/** X's logo, with its name as the label. */
export function NetworkLogo({ id, size = 16 }: { id: NetworkId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={networkOf(id).name} className="shrink-0">
      <path d={siX.path} fill={`#${siX.hex}`} />
    </svg>
  );
}

/** A channel's picture (or its initials) with its network's logo in the corner. */
export function ChannelFace({ channel, size = 32, badge = Math.max(11, Math.round(size * 0.44)) }: { channel: { name: string; avatar: string | null; network: NetworkId }; size?: number; badge?: number }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <Photo src={channel.avatar} label={channel.name} size={size} />
      <span className="absolute -right-1 -bottom-1 flex rounded-xs bg-panel">
        <NetworkLogo id={channel.network} size={badge} />
      </span>
    </span>
  );
}
