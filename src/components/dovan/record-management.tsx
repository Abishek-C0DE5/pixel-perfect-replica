"use client";

import { useState } from "react";
import { Plus, Pencil, Eye, Check, X, Trash2, ArrowRight, ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Modal, Status } from "./shared";
import { records, titleOf, type DemoRecord } from "@/lib/dovan/management";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";
import { toast } from "sonner";
export function RecordManagement({ section }: { section: string }) {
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
  const rows: DemoRecord[] = orderMode
    ? orders.map((o) => ({
        id: o.id,
        name: "Abishek Stha",
        detail: `${o.items.length} items · ${o.address}`,
        value: money(o.total),
        status: o.status,
        date: o.date,
      }))
    : (all[section] ?? []);
  const results = rows.filter(
    (r) =>
      (r.name + " " + r.id + " " + r.detail).toLowerCase().includes(q.toLowerCase()) &&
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
  return (
    <>
      <div className="data-panel">
        <div className="table-tools mt-0">
          <input
            placeholder={`Search ${titleOf(section).toLowerCase()}...`}
            aria-label="Search records"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <div className="flex items-center gap-3">
            <Select
              value={filter}
              onValueChange={(value) => {
                setFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger
                aria-label="Filter record status"
                className="h-10 w-[160px] bg-background text-xs"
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
            {!["orders", "audit-logs", "referral-transactions", "customers"].includes(section) && (
              <Button className="h-10" onClick={() => setAdding(true)}>
                <Plus />
                {section === "notifications" ? "New notification" : "Add new"}
              </Button>
            )}
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{orderMode ? "ORDER" : "ID"}</th>
                <th>{orderMode ? "CUSTOMER" : "NAME / TITLE"}</th>
                <th>{orderMode ? "TOTAL" : "DETAILS"}</th>
                <th>STATUS</th>
                <th>DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {viewRows.map((r) => (
                <tr key={r.id}>
                  <td className="font-medium">{r.id}</td>
                  <td>
                    <strong className="font-medium">{r.name}</strong>
                    <p className="text-[10px] text-muted-foreground mt-2 max-w-64 truncate">
                      {r.detail}
                    </p>
                  </td>
                  <td>{r.value}</td>
                  <td>
                    <Status value={r.status} />
                  </td>
                  <td className="text-muted-foreground text-[11px]">{r.date}</td>
                  <td>
                    <div className="flex gap-1">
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
                            <Check className="text-primary" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Reject ${r.id}`}
                            onClick={() => modify(r.id, "Rejected")}
                          >
                            <X className="text-destructive" />
                          </Button>
                        </>
                      ) : section === "audit-logs" ? null : (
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
            <p className="text-center text-muted-foreground py-12 text-sm">
              No records match your filters.
            </p>
          )}
        </div>
        <div className="flex justify-end mt-5 pt-4 border-t border-border text-[11px] text-muted-foreground">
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
              {section === "delivery-assignments" ? "Delivery partner" : "Value / summary"}
              {section === "delivery-assignments" ? (
                <select name="value" defaultValue={editing?.value}>
                  <option>Unassigned</option>
                  <option>Rajan Shrestha</option>
                  <option>Bikash Thapa</option>
                  <option>Nisha Rai</option>
                </select>
              ) : (
                <input name="value" required defaultValue={editing?.value} readOnly={orderMode} />
              )}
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
                        : section === "delivery-assignments"
                          ? ["Pending", "Assigned", "In transit", "Delivered"]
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
          {section === "delivery-assignments" && (
            <Button
              className="mt-5"
              onClick={() => {
                setEditing(detail);
                setDetail(null);
              }}
            >
              Assign delivery partner
              <TruckIcon />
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
function TruckIcon() {
  return <ArrowRight />;
}
