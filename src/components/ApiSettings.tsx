"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AppWindow, Bell, BookOpen, KeyRound, Link2, Plus, Send, Trash2, Webhook } from "lucide-react";
import { Button, CardHead, Checkbox, CopyField, Empty, Field, IconButton, Input, LinkButton, PaneHead, Panel, Row, RowIcon, Rows, Switch, timeAgo } from "./ui";
import { HoverTip } from "./Floating";
import { MenuButton, MenuItem } from "./Menu";
import { Modal } from "./Overlay";
import { AccessChoice } from "./AccessChoice";
import { Select } from "./Select";
import { askConfirm, tell } from "./Dialogs";
import { fmtDate } from "@/lib/format";
import { addWebhook, newApiKey, removeApiKey, removeConnectedApp, removeWebhook, saveWebhookOn, sendTestWebhook } from "@/app/(app)/settings/actions";
import { EVENTS } from "@/lib/api/events";
import { accessLabel, keyEnded, type Access } from "@/lib/api/accessLevels";
import type { NewKey } from "@/lib/api/keyRules";

type Hook = { id: string; url: string; events: string[]; enabled: boolean; failures: number; last_status: number | null; last_error: string | null; last_delivered_at: string | null };
type App = { id: string; name: string; access: Access; created_at: string; last_used_at: string | null };
type Key = { id: string; name: string; prefix: string; access: Access; brand_ids: string[] | null; expires_at: string | null; created_at: string; last_used_at: string | null };
type Brand = { id: string; name: string };
export type ApiInfo = { base: string; docs: string; keys: Key[]; apps: App[]; hooks: Hook[] | null; brands: Brand[] };

const EVENT_LABEL: Record<string, string> = {
  "post.published": "A post went out",
  "post.failed": "A post failed",
  "post.in_review": "A post waits for approval",
  "post.approved": "A post was approved",
  "post.rejected": "A post was sent back",
  "channel.reconnect": "An X account needs reconnecting",
};

const ENDS = [
  { value: 0, label: "Never" },
  { value: 30, label: "In 30 days" },
  { value: 90, label: "In 90 days" },
  { value: 365, label: "In a year" },
];

/** A key's limits in one line: "Drafts only · Acme · ends Mar 3". */
function limitsOf(k: Key, brands: Brand[]) {
  const names = k.brand_ids?.map((id) => brands.find((b) => b.id === id)?.name).filter(Boolean);
  return [accessLabel(k.access), names ? names.join(", ") || "its brand was deleted" : null, k.expires_at && !keyEnded(k.expires_at) ? `ends ${fmtDate(k.expires_at)}` : null].filter(Boolean).join(" · ");
}

/** Name a key and pick what it can do, where and for how long. It starts on drafts only. */
function KeyDialog({ brands, onClose, onMade }: { brands: Brand[]; onClose: () => void; onMade: (key: string) => void }) {
  const [busy, start] = useTransition();
  const [name, setName] = useState("");
  const [access, setAccess] = useState<Access>("draft");
  const [picked, setPicked] = useState<string[] | null>(null);
  const [days, setDays] = useState(0);
  const [error, setError] = useState("");
  const make = () =>
    start(async () => {
      const r = await newApiKey({ name, access, brandIds: picked, days: (days || null) as NewKey["days"] });
      if (r.key) onMade(r.key);
      else setError(r.error ?? "Couldn't make the key");
    });
  return (
    <Modal
      title="New API key"
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={make} disabled={busy || !name.trim() || picked?.length === 0}>
            Make key
          </Button>
        </>
      }
    >
      <Field label="Name">
        <Input autoFocus aria-label="Name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Claude, Cursor, our website" />
      </Field>
      <AccessChoice legend="It can" name="key-access" value={access} onChange={setAccess} />
      {brands.length > 1 ? (
        <Field label="Brands">
          <div className="flex max-h-56 flex-col overflow-y-auto rounded-md bg-shell-deep p-1">
            <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2.5 text-[14px] hover:bg-hover">
              <Checkbox checked={!picked} onChange={(on) => setPicked(on ? null : [])} />
              All brands
            </label>
            {brands.map((b) => (
              <label key={b.id} className="flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2.5 text-[14px] hover:bg-hover">
                <Checkbox checked={picked?.includes(b.id) ?? false} onChange={(on) => setPicked(on ? [...(picked ?? []), b.id] : (picked ?? []).filter((x) => x !== b.id))} />
                <span className="min-w-0 wrap-anywhere">{b.name}</span>
              </label>
            ))}
          </div>
        </Field>
      ) : null}
      <Field label="Ends">
        <Select ariaLabel="Ends" value={days} options={ENDS} onChange={setDays} />
      </Field>
      {error ? (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}

/** Keys for the REST API and the MCP server. A key acts as the person who made it, within its limits. */
export function ApiSection({ api }: { api: ApiInfo }) {
  const [busy, start] = useTransition();
  const [made, setMade] = useState<{ key: string } | null>(null);
  const mcp = `${api.base}/api/mcp`;
  const [adding, setAdding] = useState(false);
  const del = async (k: ApiInfo["keys"][number]) => {
    if (!(await askConfirm(`Delete ${k.name}?`, { body: "Apps using this key stop working.", ok: "Delete", danger: true }))) return;
    start(async () => {
      const r = await removeApiKey(k.id);
      if (r.error) await tell("Couldn't delete the key", r.error);
    });
  };
  return (
    <>
      <PaneHead title="API and MCP">
        <LinkButton href={api.docs} external variant="ghost" size="sm">
          <BookOpen /> Docs
        </LinkButton>
      </PaneHead>
      <Rows label="Addresses">
        <CopyField label="MCP server" value={mcp} />
        <CopyField label="REST API" value={`${api.base}/api/v1`} />
      </Rows>
      <Panel className="overflow-hidden">
        <CardHead label="Keys" icon={<KeyRound />} count={api.keys.length}>
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => setAdding(true)}>
            <Plus /> Add
          </Button>
        </CardHead>
        {api.keys.length ? (
          <div className="divide-y divide-line">
            {api.keys.map((k) => (
              <Row
                key={k.id}
                lead={
                  <RowIcon><KeyRound /></RowIcon>
                }
                title={k.name}
                sub={
                  <>
                    <span className="block wrap-anywhere">
                      {limitsOf(k, api.brands)}
                      {keyEnded(k.expires_at) ? <span className="text-danger"> · Ended {fmtDate(k.expires_at!)}</span> : null}
                    </span>
                    <span className="block truncate">
                      <span className="font-mono">{k.prefix}…</span> {k.last_used_at ? `used ${timeAgo(k.last_used_at)}` : "not used yet"}
                    </span>
                  </>
                }
              >
                <IconButton label="Delete key" align="end" onClick={() => del(k)} disabled={busy}>
                  <Trash2 />
                </IconButton>
              </Row>
            ))}
          </div>
        ) : (
          <Empty small figure="lockers" title="No keys yet" />
        )}
      </Panel>
      {api.apps.length ? <ConnectedApps apps={api.apps} /> : null}
      {api.hooks ? <Webhooks hooks={api.hooks} /> : null}
      {adding ? (
        <KeyDialog
          brands={api.brands}
          onClose={() => setAdding(false)}
          onMade={(key) => {
            setAdding(false);
            setMade({ key });
          }}
        />
      ) : null}
      {made ? (
        <Modal title="Your new key" wide onClose={() => setMade(null)} footer={<Button onClick={() => setMade(null)}>Done</Button>}>
          <p className="text-[14px] text-muted">It shows only once. Keep it somewhere safe.</p>
            <Rows>
              <CopyField label="Key" value={made.key} />
              <CopyField label="MCP link" value={`${mcp}/${made.key}`} />
              <CopyField label="Claude Code" value={`claude mcp add --transport http xcalibruh ${mcp} --header "Authorization: Bearer ${made.key}"`} />
            </Rows>
        </Modal>
      ) : null}
    </>
  );
}

/** Apps connected with a sign-in (OAuth), like Claude's Xcalibruh connector. Removing one signs it out at once. */
function ConnectedApps({ apps }: { apps: App[] }) {
  const [busy, start] = useTransition();
  const del = async (a: App) => {
    if (!(await askConfirm(`Remove ${a.name}?`, { body: "It stops working right away. You can connect it again later.", ok: "Remove", danger: true }))) return;
    start(async () => {
      const r = await removeConnectedApp(a.id);
      if (r.error) await tell("Couldn't remove the app", r.error);
    });
  };
  return (
    <Panel className="overflow-hidden">
      <CardHead label="Connected apps" icon={<AppWindow />} count={apps.length} />
      <div className="divide-y divide-line">
        {apps.map((a) => (
          <Row
            key={a.id}
            lead={
              <RowIcon>
                <AppWindow />
              </RowIcon>
            }
            title={a.name}
            sub={`${accessLabel(a.access)} · ${a.last_used_at ? `used ${timeAgo(a.last_used_at)}` : `connected ${fmtDate(a.created_at)}`}`}
          >
            <IconButton label="Remove app" align="end" onClick={() => del(a)} disabled={busy}>
              <Trash2 />
            </IconButton>
          </Row>
        ))}
      </div>
    </Panel>
  );
}

/** Webhooks: URLs told when posts go out, fail or wait for approval, and when a channel needs reconnecting. */
function Webhooks({ hooks }: { hooks: Hook[] }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [adding, setAdding] = useState(false);
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>(["post.published", "post.failed"]);
  const [error, setError] = useState("");
  const [secret, setSecret] = useState<string | null>(null);
  const run = (fn: () => Promise<{ error?: string }>, failTitle: string, done?: string) =>
    start(async () => {
      const r = await fn();
      if (r.error) await tell(failTitle, r.error);
      else if (done) await tell(done);
      router.refresh();
    });
  const add = () =>
    start(async () => {
      const r = await addWebhook(url, events);
      if (r.error) return setError(r.error);
      setAdding(false);
      setUrl("");
      setError("");
      setSecret(r.secret ?? null);
    });
  const del = async (h: Hook) => {
    if (await askConfirm("Delete this webhook?", { body: h.url, ok: "Delete", danger: true })) run(() => removeWebhook(h.id), "Couldn't delete the webhook");
  };
  const last = (h: Hook) =>
    h.last_error ? h.last_error : h.last_delivered_at ? `Answered ${h.last_status ?? 200}, ${timeAgo(h.last_delivered_at)}` : "Nothing sent yet";
  return (
    <Panel className="overflow-hidden">
      <CardHead label="Webhooks" icon={<Webhook />} count={hooks.length}>
        <Button variant="ghost" size="sm" aria-label="Add webhook" onClick={() => setAdding(true)} disabled={busy}>
          <Plus /> Add
        </Button>
      </CardHead>
      {hooks.length ? (
        <div className="divide-y divide-line">
          {hooks.map((h) => (
            <Row
              key={h.id}
              lead={
                <RowIcon danger={!!h.last_error}>
                  <Webhook />
                </RowIcon>
              }
              title={<span className="font-mono text-[13px]">{h.url}</span>}
              sub={<span className={`block truncate ${h.last_error ? "text-danger" : ""}`}>{last(h)}</span>}
            >
              <span tabIndex={0} aria-label={`Events: ${h.events.map((e) => EVENT_LABEL[e] ?? e).join(", ")}`} className="mr-2 flex cursor-default items-center gap-1.5 rounded-xs text-[13px] text-muted tabular-nums outline-none focus-visible:shadow-focus">
                <Bell size={14} />
                {h.events.length}
                <HoverTip text={h.events.map((e) => EVENT_LABEL[e] ?? e).join(", ")} wrap />
              </span>
              <span className="mx-1 flex">
                <Switch on={h.enabled} label={h.enabled ? "Turn off" : "Turn on"} disabled={busy} onChange={(on) => run(() => saveWebhookOn(h.id, on), "Couldn't change the webhook")} />
              </span>
              <MenuButton label="More for this webhook" disabled={busy}>
                <MenuItem icon={<Send />} onClick={() => run(() => sendTestWebhook(h.id), "Couldn't send the test", "Test sent")}>
                  Send a test
                </MenuItem>
                <MenuItem icon={<Trash2 />} danger onClick={() => void del(h)}>
                  Delete
                </MenuItem>
              </MenuButton>
            </Row>
          ))}
        </div>
      ) : (
        <Empty small figure="relay" title="No webhooks yet" />
      )}
      {adding ? (
        <Modal
          title="Add webhook"
          onClose={() => setAdding(false)}
          footer={
            <>
              <Button variant="plain" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button onClick={add} disabled={busy || !url.trim() || !events.length}>
                Add
              </Button>
            </>
          }
        >
          <Field label="URL" icon={<Link2 />}>
            <Input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" inputMode="url" />
          </Field>
          <Field label="Events" icon={<Bell />}>
            <div className="flex flex-col rounded-md bg-shell-deep p-1">
              {EVENTS.map((e) => (
                <label key={e} className="flex h-9 cursor-pointer items-center gap-2 rounded-sm px-2.5 text-[14px] hover:bg-hover">
                  <Checkbox checked={events.includes(e)} onChange={(on) => setEvents((x) => (on ? [...x, e] : x.filter((y) => y !== e)))} />
                  <span className="flex-1">{EVENT_LABEL[e]}</span>
                  <code className="font-mono text-[12px] text-faint">{e}</code>
                </label>
              ))}
            </div>
          </Field>
          {error ? <p className="text-[13px] text-danger">{error}</p> : null}
        </Modal>
      ) : null}
      {secret ? (
        <Modal title="Webhook added" onClose={() => setSecret(null)} footer={<Button onClick={() => setSecret(null)}>Done</Button>}>
          <p className="text-[14px] text-muted">The signing secret shows only once.</p>
          <Rows>
            <CopyField label="Secret" value={secret} />
          </Rows>
        </Modal>
      ) : null}
    </Panel>
  );
}
