"use client";

import { useState, useTransition } from "react";
import { Layers, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button, ErrorNote, Field, Row, Rows } from "./ui";
import { MenuButton, MenuItem } from "./Menu";
import { Modal } from "./Overlay";
import { ChannelFace, NetworkLogo } from "./NetworkLogo";
import { askConfirm, tell } from "./Dialogs";
import { Select } from "./Select";
import type { Channel } from "@/lib/channels";
import { removeChannel, setChannelBrand } from "@/app/(app)/channels/actions";

/** X's sign-in, started by the server. A full page load: it ends on X, not in the app. */
const CONNECT = "/api/channels/x/connect";
const connect = () => {
  window.location.href = CONNECT;
};

/** The button that goes to X's sign-in. Off while the server has no X app keys. */
export function ConnectX({ ready, children }: { ready: boolean; children: React.ReactNode }) {
  return (
    <Button onClick={connect} disabled={!ready} title={ready ? undefined : "X isn't set up on this server yet"}>
      <Plus /> {children}
    </Button>
  );
}

export function ChannelsView({ channels, ready, error, brands = [] }: { channels: Channel[]; ready: boolean; error: string | null; brands?: { id: string; name: string }[] }) {
  const [brand, setBrand] = useState("all");
  const [moving, setMoving] = useState<Channel | null>(null);
  const [, start] = useTransition();
  // One brand picked in the sidebar leaves nothing to filter.
  const mixed = brands.length > 1 && new Set(channels.map((c) => c.brand_id)).size > 1;
  const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name ?? "No brand";
  const del = async (c: Channel) => {
    if (!(await askConfirm(`Remove ${c.name}?`, { body: "Scheduled posts stop going to this account.", ok: "Remove", danger: true }))) return;
    start(async () => {
      const r = await removeChannel(c.id);
      if (r.error) await tell("Couldn't remove the account", r.error);
    });
  };
  const move = (c: Channel, brandId: string) =>
    start(async () => {
      const r = await setChannelBrand(c.id, brandId);
      if (r.error) await tell("Couldn't move the account", r.error);
    });
  const shown = brand === "all" ? channels : brand === "none" ? channels.filter((c) => !c.brand_id) : channels.filter((c) => c.brand_id === brand);
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8">
      {error ? <ErrorNote message={error} /> : null}
      {channels.length ? (
        <section className="flex flex-col gap-3">
          {mixed ? (
            <Select<string>
              rest="all"
              lead={<Layers />}
              ariaLabel="Brand"
              className="max-w-56"
              value={brand}
              onChange={setBrand}
              options={[{ value: "all", label: "All brands" }, ...brands.map((b) => ({ value: b.id, label: b.name })), { value: "none", label: "No brand" }]}
            />
          ) : null}
          {shown.length ? (
            <Rows label="X accounts">
              {shown.map((c) => (
                <Row
                  key={c.id}
                  lead={<ChannelFace channel={c} size={32} badge={14} />}
                  title={c.name}
                  sub={<span className="block truncate">{c.username ? `@${c.username}` : "X"}</span>}
                >
                  {mixed ? <span className="mr-2 hidden text-[12px] text-muted sm:block">{brandName(c.brand_id)}</span> : null}
                  {c.status === "reconnect" ? (
                    <Button variant="danger" size="sm" onClick={() => connect()}>
                      <RefreshCw /> Reconnect
                    </Button>
                  ) : null}
                  <MenuButton label={`More for ${c.name}`}>
                    {brands.length ? (
                      <MenuItem icon={<Layers />} onClick={() => setMoving(c)}>
                        Move to a brand
                      </MenuItem>
                    ) : null}
                    {c.status === "reconnect" ? null : (
                      <MenuItem icon={<RefreshCw />} onClick={() => connect()}>
                        Reconnect
                      </MenuItem>
                    )}
                    <MenuItem icon={<Trash2 />} danger onClick={() => void del(c)}>
                      Remove
                    </MenuItem>
                  </MenuButton>
                </Row>
              ))}
            </Rows>
          ) : (
            <p className="rounded-lg bg-panel px-4 py-6 text-center text-[13px] text-muted shadow-card">No matches</p>
          )}
        </section>
      ) : (
        <section className="flex flex-col items-start gap-5">
          <NetworkLogo id="x" size={32} />
          <h2 className="text-[22px] leading-[1.15] font-medium tracking-[-0.025em] text-balance">
            Connect your X account. <span className="text-muted">Post to it from the calendar.</span>
          </h2>
          <ConnectX ready={ready}>Connect X account</ConnectX>
          {ready ? null : <ErrorNote message="X isn't set up on this server yet" />}
        </section>
      )}
      {moving ? (
        <Modal title={`Move ${moving.name}`} onClose={() => setMoving(null)}>
          <Field label="Brand" icon={<Layers />}>
            <Select
              ariaLabel="Brand"
              value={moving.brand_id ?? ""}
              placeholder="No brand"
              onChange={(v) => {
                move(moving, v);
                setMoving(null);
              }}
              options={brands.map((b) => ({ value: b.id, label: b.name }))}
            />
          </Field>
        </Modal>
      ) : null}
    </div>
  );
}
