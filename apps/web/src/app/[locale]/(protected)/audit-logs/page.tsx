"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getAuditLogs, type AuditLog } from "@/lib/api/audit-logs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ACTIONS = [
  "CONTRACT_CREATED",
  "CONTRACT_UPDATED",
  "CONTRACT_STATUS_CHANGED",
  "CONTRACT_ARCHIVED",
  "APPROVAL_CREATED",
  "APPROVAL_STATUS_CHANGED",
];

const ENTITY_TYPES = ["CONTRACT", "APPROVAL"];

function getActionLabel(action: string) {
  return action
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getActionBadgeClass(action: string) {
  switch (action) {
    case "CONTRACT_CREATED":
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
    case "CONTRACT_STATUS_CHANGED":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
    case "APPROVAL_CREATED":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
    case "APPROVAL_STATUS_CHANGED":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function AuditLogsPage() {
  const t = useTranslations("AuditLogs");
  const locale = useLocale();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const intlLocale = locale === "vi" ? "vi-VN" : "en-US";

  function formatDate(value: string | Date) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat(intlLocale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  function actionLabel(value: string) {
    switch (value) {
      case "CONTRACT_CREATED":
        return t("actions.contractCreated");
      case "CONTRACT_UPDATED":
        return t("actions.contractUpdated");
      case "CONTRACT_STATUS_CHANGED":
        return t("actions.contractStatusChanged");
      case "CONTRACT_ARCHIVED":
        return t("actions.contractArchived");
      case "APPROVAL_CREATED":
        return t("actions.approvalCreated");
      case "APPROVAL_STATUS_CHANGED":
        return t("actions.approvalStatusChanged");
      default:
        return getActionLabel(value);
    }
  }

  const loadAuditLogs = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const response = await getAuditLogs({
          action: action || undefined,
          entityType: entityType || undefined,
          sortOrder,
          page,
          limit: 10,
        });

        if (signal?.aborted) return;

        setLogs(response.data);
        setTotalPages(response.meta.totalPages);
      } catch {
        if (!signal?.aborted) {
          setError(t("errors.load"));
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [action, entityType, sortOrder, page, t],
  );

  useEffect(() => {
    const controller = new AbortController();

    void Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        return loadAuditLogs(controller.signal);
      }
    });

    return () => {
      controller.abort();
    };
  }, [loadAuditLogs]);

  const metadata = selectedLog?.metadata;

  const comment =
    typeof metadata?.comment === "string" ? metadata.comment : null;
  const fromStatus =
    typeof metadata?.fromStatus === "string" ? metadata.fromStatus : null;
  const toStatus =
    typeof metadata?.toStatus === "string" ? metadata.toStatus : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="mt-1 text-muted-foreground">{t("description")}</p>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1 space-y-2">
            <label htmlFor="audit-action" className="text-sm font-medium">
              {t("filters.action")}
            </label>

            <select
              id="audit-action"
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              <option value="">{t("filters.allActions")}</option>

              {ACTIONS.map((item) => (
                <option key={item} value={item}>
                  {actionLabel(item)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-2">
            <label htmlFor="audit-entity" className="text-sm font-medium">
              {t("filters.entity")}
            </label>
            <select
              id="audit-entity"
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                setPage(1);
              }}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              <option value="">{t("filters.allEntities")}</option>
              {ENTITY_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item === "CONTRACT"
                    ? t("entities.contract")
                    : t("entities.approval")}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-2">
            <label htmlFor="audit-sort" className="text-sm font-medium">
              {t("filters.sort")}
            </label>
            <select
              id="audit-sort"
              value={sortOrder}
              onChange={(event) => {
                setSortOrder(event.target.value as "asc" | "desc");
                setPage(1);
              }}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              <option value="desc">{t("filters.newestFirst")}</option>
              <option value="asc">{t("filters.oldestFirst")}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setAction("");
              setEntityType("");
              setSortOrder("desc");
              setPage(1);
            }}
            className="h-9 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            {t("filters.reset")}
          </button>
        </div>
      </div>

      {loading && (
        <div className="overflow-hidden rounded-lg border">
          <div className="border-b bg-muted/40 px-4 py-3">
            <div className="h-4 w-34 animate-pulse rounded bg-muted" />
          </div>

          <div className="divide-y">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="flex items-center gap-4 px-4 py-4">
                <div className="h-5 w-36 animate-pulse rounded bg-muted" />
                <div className="h-5 w-24 animate-pulse rounded bg-muted" />
                <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                <div className="h-4 w-28 animate-pulse rounded bg-muted" />
                <div className="ml-auto h-8 w-16 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6">
          <div className="space-y-1">
            <p className="font-medium text-destructive">{t("errors.title")}</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>

          <button
            type="button"
            onClick={() => void loadAuditLogs()}
            className="mt-4 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted"
          >
            {t("tryAgain")}
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="overflow-hidden rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium">
                    {t("columns.action")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    {t("columns.entity")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    {t("columns.entityId")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    {t("columns.actor")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    {t("columns.date")}
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    {t("columns.details")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b last:border-b-0">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${getActionBadgeClass(log.action)}`}
                      >
                        {actionLabel(log.action)}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="rounded-md border px-2.5 py-1 text-xs font-medium">
                        {log.entityType === "CONTRACT"
                          ? t("entities.contract")
                          : log.entityType === "APPROVAL"
                            ? t("entities.approval")
                            : log.entityType?.toUpperCase()}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className="block max-w-[280px] truncate font-mono text-xs text-muted-foreground"
                        title={log.entityId}
                      >
                        {log.entityId}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="block max-w-[280px]">
                        <p className="truncate text-sm font-medium">
                          {log.actor.name?.trim() || log.actor.email}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {log.actor.email}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-muted-foreground">
                      {formatDate(log.createdAt)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                      >
                        {t("view")}
                      </button>
                    </td>
                  </tr>
                ))}

                {logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="space-y-1">
                        <p className="font-medium">{t("emptyTitle")}</p>
                        <p className="text-sm text-muted-foreground">
                          {t("emptyDescription")}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  {t("pagination.page")}{" "}
                  <span className="font-medium text-foreground">{page}</span>{" "}
                  {t("pagination.of")}{" "}
                  <span className="font-medium text-foreground">
                    {totalPages}
                  </span>
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
                  >
                    {t("pagination.previous")}
                  </button>

                  <button
                    type="button"
                    disabled={page >= totalPages || loading}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    className="rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
                  >
                    {t("pagination.next")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog
        open={selectedLog !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedLog(null);
        }}
      >
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{t("detailsTitle")}</DialogTitle>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">{t("columns.action")}</p>
                  <p className="mt-1 font-medium">
                    {actionLabel(selectedLog.action)}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground">{t("columns.entity")}</p>
                  <p className="mt-1 font-medium">
                    {selectedLog.entityType === "CONTRACT"
                      ? t("entities.contract")
                      : selectedLog.entityType === "APPROVAL"
                        ? t("entities.approval")
                        : selectedLog.entityType}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground">
                    {t("columns.entityId")}
                  </p>
                  <p className="mt-1 break-all font-mono text-xs">
                    {selectedLog.entityId}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground">
                    {t("details.actorId")}
                  </p>
                  <p className="mt-1 break-all font-mono text-xs">
                    {selectedLog.actorId}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {comment && (
                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">
                      {t("details.comment")}
                    </p>
                    <div className="rounded-md border bg-muted/40 p-3 text-sm">
                      {comment}
                    </div>
                  </div>
                )}

                {(fromStatus || toStatus) && (
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {fromStatus && (
                      <div>
                        <p className="text-muted-foreground">
                          {t("details.fromStatus")}
                        </p>
                        <p className="mt-1 font-medium">{fromStatus}</p>
                      </div>
                    )}
                    {toStatus && (
                      <div>
                        <p className="text-muted-foreground">
                          {t("details.toStatus")}
                        </p>
                        <p className="mt-1 font-medium">{toStatus}</p>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <p className="mb-2 text-sm text-muted-foreground">
                    {t("details.metadata")}
                  </p>
                  <pre className="max-h-[320px] overflow-auto rounded-md border bg-muted/40 p-4 font-mono text-xs leading-5">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="text-sm">
                <p className="text-muted-foreground">{t("columns.date")}</p>
                <p className="mt-1">{formatDate(selectedLog.createdAt)}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
