"use client";

import { useState } from "react";
import {
  Plus,
  Pencil,
  Eye,
  Check,
  X,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Send,
  Search,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Modal, Status } from "./shared";
import { adminSectionMeta, records, titleOf, type DemoRecord } from "@/lib/dovan/management";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";
import { toast } from "sonner";
type SectionColumnConfig = {
  id: string;
  primary: string;
  value: string;
  status: string;
  date: string;
  addLabel?: string;
};

const SECTION_COLUMNS: Record<string, SectionColumnConfig> = {
  categories: {
    id: "ID",
    primary: "CATEGORY",
    value: "CATALOG",
    status: "STATUS",
    date: "UPDATED",
    addLabel: "Add category",
  },
  "seller-approvals": {
    id: "SUBMISSION",
    primary: "SELLER & LISTING",
    value: "PRICE",
    status: "REVIEW STATUS",
    date: "SUBMITTED",
  },
  orders: {
    id: "ORDER",
    primary: "CUSTOMER",
    value: "AMOUNT",
    status: "FULFILLMENT",
    date: "DATE",
  },
  customers: {
    id: "CUSTOMER ID",
    primary: "CUSTOMER",
    value: "ORDERS",
    status: "STATUS",
    date: "LAST ACTIVE",
  },
  promotions: {
    id: "ID",
    primary: "PROMOTION & CODE",
    value: "REDEMPTIONS",
    status: "STATUS",
    date: "VALID UNTIL",
    addLabel: "New promotion",
  },
  rewards: {
    id: "ID",
    primary: "REWARD & POINTS",
    value: "REDEEMED",
    status: "STATUS",
    date: "UPDATED",
    addLabel: "New reward",
  },
  "referral-transactions": {
    id: "TXN ID",
    primary: "REFERRAL PAIR",
    value: "POINTS",
    status: "STATUS",
    date: "DATE",
  },
  "support-tickets": {
    id: "TICKET",
    primary: "ISSUE & CUSTOMER",
    value: "PRIORITY",
    status: "STATUS",
    date: "CREATED",
    addLabel: "New ticket",
  },
  notifications: {
    id: "ID",
    primary: "NOTIFICATION",
    value: "RECIPIENTS",
    status: "STATUS",
    date: "DATE",
    addLabel: "New notification",
  },
  announcements: {
    id: "ID",
    primary: "ANNOUNCEMENT",
    value: "AUDIENCE",
    status: "STATUS",
    date: "SCHEDULED",
    addLabel: "New announcement",
  },
  "audit-logs": {
    id: "LOG ID",
    primary: "ACTION & RESOURCE",
    value: "CATEGORY",
    status: "STATUS",
    date: "TIMESTAMP",
  },
};

export function RecordManagement({
  section,
  hideHeader = false,
}: {
  section: string;
  hideHeader?: boolean;
}) {
  const { orders, setOrders } = useDemo();
  const [all, setAll] = useState<Record<string, DemoRecord[]>>(records);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<DemoRecord | null>(null);
  const [adding, setAdding] = useState(false);
  const [detail, setDetail] = useState<DemoRecord | null>(null);
  const [deleteRecord, setDeleteRecord] = useState<DemoRecord | null>(null);
  const orderMode = section === "orders";
  const cols = SECTION_COLUMNS[section] ?? {
    id: "ID",
    primary: "NAME / TITLE",
    value: "DETAILS",
    status: "STATUS",
    date: "DATE",
    addLabel: "Add new",
  };
  const canCreate = Boolean(cols.addLabel) && !["orders", "audit-logs", "referral-transactions", "customers", "seller-approvals"].includes(section);
  const rows: (DemoRecord & { payment?: string })[] = orderMode
    ? orders.map((o) => ({
        id: o.id,
        name: "Abishek Stha",
        detail: `${o.items.length} items · ${o.address}`,
        value: money(o.total),
        payment: o.payment,
        status: o.status,
        date: o.date,
      }))
    : (all[section] ?? []);
  const results = rows.filter(
    (r) =>
      (r.name + " " + r.id + " " + r.detail + " " + r.value).toLowerCase().includes(q.toLowerCase()) &&
      (filter === "All statuses" || r.status === filter),
  );
  const statuses = [...new Set(rows.map((r) => r.status))];
  const update = (id: string, changes: Partial<DemoRecord>) => {
    if (orderMode) {
      if (changes.status)
        setOrders((old) =>
          old.map((o) => (o.id === id ? { ...o, status: changes.status ?? o.status } : o)),
        );
    } else
      setAll((old) => ({
        ...old,
        [section]: (old[section] ?? []).map((r) => (r.id === id ? { ...r, ...changes } : r)),
      }));
  };
  const modify = (id: string, status: string) => {
    update(id, { status });
    toast.success(`Demo record updated: ${status}.`);
  };
  const viewRows = results.slice((page - 1) * 7, page * 7);
  const controls = (
    <>
      <div className="admin-toolbar-search flex-1 min-w-[140px] max-w-[210px] md:!w-[220px] md:!flex-none !h-8 md:!h-9">
        <Search size={13} />
        <input
          placeholder={`Search ${titleOf(section).toLowerCase()}...`}
          aria-label="Search records"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <Select
        value={filter}
        onValueChange={(value) => {
          setFilter(value);
          setPage(1);
        }}
      >
        <SelectTrigger
          aria-label="Filter record status"
          className="h-8 md:h-9 w-auto min-w-[118px] md:w-[145px] bg-background text-xs"
        >
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All statuses" className="text-xs">
            All statuses
          </SelectItem>
          {statuses.map((s) => (
            <SelectItem key={s} value={s} className="text-xs">
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {canCreate && (
        <Button
          size="sm"
          className="h-8 md:h-9 px-2.5 text-xs w-fit shrink-0"
          onClick={() => setAdding(true)}
        >
          <Plus size={13} />
          {cols.addLabel}
        </Button>
      )}
    </>
  );

  return (
    <>
      <div className="admin-flat-section">
        {hideHeader ? (
          <div className="admin-toolbar !flex !flex-wrap items-center gap-2">
            <div className="admin-toolbar-search flex-1 min-w-[140px] max-w-[210px] sm:!w-[220px] !h-8 md:!h-9">
              <Search size={14} />
              <input
                placeholder={`Search ${titleOf(section).toLowerCase()}...`}
                aria-label="Search records"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="admin-toolbar-actions">
              <Select
                value={filter}
                onValueChange={(value) => {
                  setFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter record status"
                  className="h-9 w-[145px] bg-background text-xs"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All statuses" className="text-xs">
                    All statuses
                  </SelectItem>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s} className="text-xs">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {canCreate && (
                <Button size="sm" className="h-9 shrink-0" onClick={() => setAdding(true)}>
                  <Plus size={14} />
                  {cols.addLabel}
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="admin-header-bar !mb-0">
            <div>
              <h1>{titleOf(section)}</h1>
              <p>
                {adminSectionMeta[section]?.description ??
                  "Storefront catalog, operations, and community management."}
              </p>
            </div>
            <div className="admin-header-controls !flex !flex-wrap items-center gap-2 w-full md:w-auto">
              {controls}
            </div>
          </div>
        )}
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{cols.id}</th>
                <th>{cols.primary}</th>
                {orderMode && <th>PAYMENT</th>}
                <th>{cols.value}</th>
                <th>{cols.status}</th>
                <th>{cols.date}</th>
                <th className="text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {viewRows.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-xs font-medium text-muted-foreground">{r.id}</td>
                  <td>
                    <strong className="font-medium text-foreground">{r.name}</strong>
                    <p className="text-[11px] text-muted-foreground mt-0.5 max-w-xs truncate">
                      {r.detail}
                    </p>
                  </td>
                  {orderMode && (
                    <td className="text-xs text-muted-foreground">{r.payment ?? "Cash on delivery"}</td>
                  )}
                  <td className="font-medium">{r.value}</td>
                  <td>
                    <Status value={r.status} />
                  </td>
                  <td className="text-muted-foreground text-xs">{r.date}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`View ${r.id}`}
                        onClick={() => setDetail(r)}
                      >
                        <Eye size={14} />
                      </Button>
                      {section === "seller-approvals" && r.status === "Pending" ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Approve ${r.id}`}
                            onClick={() => modify(r.id, "Approved")}
                          >
                            <Check className="text-primary" size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Reject ${r.id}`}
                            onClick={() => modify(r.id, "Rejected")}
                          >
                            <X className="text-destructive" size={14} />
                          </Button>
                        </>
                      ) : section === "audit-logs" || section === "referral-transactions" ? null : (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${r.id}`}
                          onClick={() => setEditing(r)}
                        >
                          <Pencil size={14} />
                        </Button>
                      )}
                      {!["orders", "audit-logs", "referral-transactions"].includes(section) && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${r.id}`}
                          onClick={() => setDeleteRecord(r)}
                        >
                          <Trash2 size={14} className="text-muted-foreground" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!results.length && (
            <div className="admin-empty">
              <div className="admin-empty-icon">
                <Inbox size={18} />
              </div>
              <h3>No {titleOf(section).toLowerCase()} found</h3>
              <p>Try a different search query or reset your status filter.</p>
              <div className="flex gap-2 mt-1">
                {(q || filter !== "All statuses") && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setQ("");
                      setFilter("All statuses");
                      setPage(1);
                    }}
                  >
                    Clear filters
                  </Button>
                )}
                {canCreate && (
                  <Button size="sm" onClick={() => setAdding(true)}>
                    <Plus size={14} />
                    {cols.addLabel}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="admin-mobile-list">
          {viewRows.map((r) => (
            <div className="admin-mobile-row" key={`m-${r.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-muted-foreground">{r.id} · {r.date}</div>
                  <div className="font-medium text-sm truncate mt-0.5">{r.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{r.detail}</div>
                </div>
                <Status value={r.status} />
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="font-medium">
                  {r.value}
                  {orderMode && r.payment ? ` · ${r.payment}` : ""}
                </span>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" aria-label={`View ${r.id}`} onClick={() => setDetail(r)}>
                    <Eye size={14} />
                  </Button>
                  {section === "seller-approvals" && r.status === "Pending" ? (
                    <>
                      <Button variant="ghost" size="icon" aria-label={`Approve ${r.id}`} onClick={() => modify(r.id, "Approved")}>
                        <Check className="text-primary" size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Reject ${r.id}`} onClick={() => modify(r.id, "Rejected")}>
                        <X className="text-destructive" size={14} />
                      </Button>
                    </>
                  ) : section === "audit-logs" || section === "referral-transactions" ? null : (
                    <Button variant="ghost" size="icon" aria-label={`Edit ${r.id}`} onClick={() => setEditing(r)}>
                      <Pencil size={14} />
                    </Button>
                  )}
                  {!["orders", "audit-logs", "referral-transactions"].includes(section) && (
                    <Button variant="ghost" size="icon" aria-label={`Delete ${r.id}`} onClick={() => setDeleteRecord(r)}>
                      <Trash2 size={14} className="text-muted-foreground" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!results.length && (
            <div className="admin-empty">
              <div className="admin-empty-icon">
                <Inbox size={18} />
              </div>
              <h3>No {titleOf(section).toLowerCase()} found</h3>
              <p>Try a different search query or reset your status filter.</p>
            </div>
          )}
        </div>
        <div className="admin-pagination">
          <span>
            Showing {results.length === 0 ? 0 : (page - 1) * 7 + 1}–{Math.min(page * 7, results.length)} of {results.length} records
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous records"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next records"
              disabled={page * 7 >= results.length}
              onClick={() => setPage(page + 1)}
            >
              <ArrowRight />
            </Button>
          </div>
        </div>
      </div>
      {(adding || editing) && (
        <Modal
          title={`${editing ? "Edit" : "Add"} ${titleOf(section).toLowerCase()}`}
          close={() => {
            setAdding(false);
            setEditing(null);
          }}
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              const record: DemoRecord = {
                id: editing?.id ?? `DM-${Date.now().toString().slice(-5)}`,
                name: String(d.get("name")),
                detail: String(d.get("detail")),
                value: String(d.get("value")),
                status: String(d.get("status")),
                date: "Nov 28, 2026",
              };
              if (editing) update(editing.id, record);
              else setAll((old) => ({ ...old, [section]: [record, ...(old[section] ?? [])] }));
              setEditing(null);
              setAdding(false);
              toast.success("Demo changes saved.");
            }}
          >
            <label className="form-field">
              Name / title
              <input
                name="name"
                required
                minLength={3}
                defaultValue={editing?.name}
                readOnly={orderMode}
              />
            </label>
            <label className="form-field">
              Details
              <textarea
                name="detail"
                required
                minLength={3}
                rows={3}
                defaultValue={editing?.detail}
                readOnly={orderMode}
              />
            </label>
            <label className="form-field">
              Value / summary
              <input name="value" required defaultValue={editing?.value} readOnly={orderMode} />
            </label>
            <label className="form-field">
              Status
              <select
                name="status"
                defaultValue={editing?.status ?? (orderMode ? "Preparing" : "Active")}
              >
                {(orderMode
                  ? ["Preparing", "Assigned", "In transit", "Delivered", "Cancelled"]
                  : section === "support-tickets"
                    ? ["Open", "Resolved"]
                    : section === "seller-approvals"
                      ? ["Pending", "Approved", "Rejected"]
                      : section === "notifications"
                        ? ["Draft", "Sent"]
                        : [
                            "Active",
                            "Inactive",
                            "Pending",
                            "Approved",
                            "Rejected",
                            "Completed",
                            "Online",
                            "Offline",
                          ]
                ).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <Button type="submit" className="w-full">
              Save changes
              <Check />
            </Button>
          </form>
        </Modal>
      )}
      {detail && (
        <Modal title={`${detail.id} · Details`} close={() => setDetail(null)}>
          <Status value={detail.status} />
          <h3 className="text-lg mt-5">{detail.name}</h3>
          <p className="text-sm text-muted-foreground mt-3 leading-7">{detail.detail}</p>
          <div className="summary-row border-t border-border pt-4">
            <span>Summary</span>
            <strong>{detail.value}</strong>
          </div>
          <div className="summary-row">
            <span>Date</span>
            <span>{detail.date}</span>
          </div>
          {orderMode &&
            orders
              .find((o) => o.id === detail.id)
              ?.items.map((item) => (
                <div key={item.id} className="summary-row">
                  <span>{titleOf(item.id)}</span>
                  <span>× {item.quantity}</span>
                </div>
              ))}
          {section === "support-tickets" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                modify(detail.id, "Resolved");
                setDetail(null);
                toast.success("Demo reply sent and ticket resolved.");
              }}
            >
              <textarea
                aria-label="Support reply"
                required
                minLength={10}
                placeholder="Write a reply to this customer..."
                rows={3}
                className="my-4"
              />
              <Button type="submit">
                Reply & resolve
                <Send />
              </Button>
            </form>
          )}
          {section === "notifications" && detail.status === "Draft" && (
            <Button
              className="mt-5"
              onClick={() => {
                modify(detail.id, "Sent");
                setDetail(null);
              }}
            >
              Send demo notification
              <Send />
            </Button>
          )}
        </Modal>
      )}
      {deleteRecord && (
        <Modal title="Delete this record?" close={() => setDeleteRecord(null)}>
          <p className="text-sm text-muted-foreground">
            Remove {deleteRecord.name} from this demonstration?
          </p>
          <div className="flex gap-3 justify-end mt-6">
            <Button variant="outline" onClick={() => setDeleteRecord(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setAll((old) => ({
                  ...old,
                  [section]: (old[section] ?? []).filter((r) => r.id !== deleteRecord.id),
                }));
                setDeleteRecord(null);
                toast.success("Demo record deleted.");
              }}
            >
              Delete
              <Trash2 />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
