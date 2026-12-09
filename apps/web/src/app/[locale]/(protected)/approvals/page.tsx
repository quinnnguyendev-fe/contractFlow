"use client";

import { Contract } from "@/features/contracts/lib/types";
import {
  Approval,
  createApproval,
  getContractApprovals,
  updateApproval,
} from "@/lib/api/approvals";
import { getContracts } from "@/lib/api/contracts";
import { getUsers, User } from "@/lib/api/users";
import { CurrentUser, getCurrentUser } from "@/lib/auth/current-user";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const statusStyles: Record<string, string> = {
  PENDING:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  APPROVED:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
};

export default function ApprovalsPage() {
  const t = useTranslations("Approvals");
  const locale = useLocale();

  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [approvals, setApprovals] = useState<Approval[]>([]);

  const [loadingContracts, setLoadingContracts] = useState(true);
  const [loadingApprovals, setLoadingApprovals] = useState(false);
  const [error, setError] = useState("");

  const [users, setUsers] = useState<User[]>([]);
  const [selectedApproverId, setSelectedApproverId] = useState("");
  const [creatingApproval, setCreatingApproval] = useState(false);
  const [updatingApprovalId, setUpdatingApprovalId] = useState<string | null>(
    null,
  );
  const [approvalComments, setApprovalComments] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    async function loadContracts() {
      try {
        const response = await getContracts();
        setContracts(response);

        if (response.length > 0) {
          setSelectedContractId(response[0].id);
        }
      } catch (error) {
        setError(
          error instanceof Error ? error.message : t("errors.loadContracts"),
        );
      } finally {
        setLoadingContracts(false);
      }
    }

    async function loadUsers() {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : t("errors.loadUsers"),
        );
      }
    }

    loadContracts();
    loadUsers();
  }, [t]);

  useEffect(() => {
    if (!selectedContractId) return;

    let cancelled = false;

    async function loadApprovals() {
      setLoadingApprovals(true);
      setError("");

      try {
        const data = await getContractApprovals(selectedContractId);

        if (!cancelled) {
          setApprovals(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error ? error.message : t("errors.loadApprovals"),
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingApprovals(false);
        }
      }
    }

    void loadApprovals();

    return () => {
      cancelled = true;
    };
  }, [selectedContractId, t]);

  const selectedContract = contracts.find(
    (contract) => contract.id === selectedContractId,
  );

  const [currentUser] = useState<CurrentUser | null>(() => getCurrentUser());

  function formatDate(date: Date | string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(parsedDate);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("description")}</p>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <label htmlFor="contract" className="mb-2 block text-sm font-medium">
          {t("contract")}
        </label>

        <select
          id="contract"
          value={selectedContractId}
          onChange={(e) => setSelectedContractId(e.target.value)}
          disabled={loadingContracts || contracts.length === 0}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        >
          {loadingContracts ? (
            <option value="">{t("loadingContracts")}</option>
          ) : contracts.length === 0 ? (
            <option value="">{t("noContractsAvailable")}</option>
          ) : (
            contracts.map((contract) => (
              <option key={contract.id} value={contract.id}>
                {contract.contractNumber} - {contract.title}
              </option>
            ))
          )}
        </select>

        {loadingContracts && (
          <div className="mt-2 h-2 w-32 animate-pulse rounded bg-muted" />
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loadingContracts && contracts.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <span className="text-xl">📄</span>
          </div>
          <h2 className="font-semibold">{t("noContractsTitle")}</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {t("noContractsDescription")}
          </p>
        </div>
      )}

      {selectedContract && (
        <div className="rounded-lg border bg-card">
          <div className="border-b p-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">
                {selectedContract.contractNumber}
              </span>
              <h2 className="font-semibold">{selectedContract.title}</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {t("contractStatus")}:
                </span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    selectedContract.status === "pending"
                      ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                      : selectedContract.status === "active"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        : selectedContract.status === "draft"
                          ? "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                          : "bg-muted text-muted-foreground"
                  }`}
                >
                  {t(`contractStatuses.${selectedContract.status}`)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4">
            {loadingApprovals ? (
              <div className="space-y-4">
                {[1, 2].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-md border p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="h-4 w-24 rounded bg-muted" />
                        <div className="h-4 w-48 rounded bg-muted" />
                      </div>
                      <div className="h-6 w-20 rounded-full bg-muted" />
                    </div>
                    <div className="mt-4 h-3 w-32 rounded bg-muted" />
                  </div>
                ))}
              </div>
            ) : approvals.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <span className="text-xl">📋</span>
                </div>
                <h3 className="font-semibold">{t("noApprovalsTitle")}</h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {t("noApprovalsDescription")}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {approvals.map((approval) => {
                  const approver = users.find(
                    (user) => user.id === approval.approverId,
                  );

                  return (
                    <div key={approval.id} className="rounded-md border p-4">
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-sm font-medium">{t("approver")}</p>
                          <p className="text-sm text-muted-foreground">
                            {approver?.name ||
                              approver?.email ||
                              approval.approverId}
                          </p>
                        </div>

                        <span
                          className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium ${
                            statusStyles[approval.status] ??
                            "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {t(`approvalStatuses.${approval.status}`)}
                        </span>
                      </div>

                      {approval.comment && (
                        <div className="mt-4 rounded-md bg-muted/50 p-3">
                          <p className="text-xs font-medium text-muted-foreground">
                            {t("comment")}
                          </p>
                          <p className="mt-1 text-sm">{approval.comment}</p>
                        </div>
                      )}

                      {approval.status === "PENDING" &&
                        approval.approverId === currentUser?.id && (
                          <div className="mt-4 space-y-3 border-t pt-4">
                            <textarea
                              id={`comment-${approval.id}`}
                              value={approvalComments[approval.id] ?? ""}
                              onChange={(e) =>
                                setApprovalComments((prev) => ({
                                  ...prev,
                                  [approval.id]: e.target.value,
                                }))
                              }
                              placeholder={t("commentPlaceholder")}
                              className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />

                            <div className="flex gap-2">
                              <button
                                type="button"
                                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                onClick={async () => {
                                  setUpdatingApprovalId(approval.id);
                                  try {
                                    setError("");
                                    await updateApproval(
                                      selectedContractId,
                                      approval.id,
                                      {
                                        status: "APPROVED",
                                        comment:
                                          approvalComments[
                                            approval.id
                                          ]?.trim() || undefined,
                                      },
                                    );

                                    setApprovalComments((prev) => ({
                                      ...prev,
                                      [approval.id]: "",
                                    }));

                                    const data =
                                      await getContractApprovals(
                                        selectedContractId,
                                      );
                                    setApprovals(data);
                                  } catch (error) {
                                    setError(
                                      error instanceof Error
                                        ? error.message
                                        : t("errors.approve"),
                                    );
                                  } finally {
                                    setUpdatingApprovalId(null);
                                  }
                                }}
                                disabled={updatingApprovalId === approval.id}
                              >
                                {updatingApprovalId === approval.id
                                  ? t("processing")
                                  : t("approve")}
                              </button>

                              <button
                                type="button"
                                className="rounded-md border border-destructive px-4 py-2 text-sm font-medium text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                                onClick={async () => {
                                  setUpdatingApprovalId(approval.id);
                                  try {
                                    setError("");
                                    await updateApproval(
                                      selectedContractId,
                                      approval.id,
                                      {
                                        status: "REJECTED",
                                        comment:
                                          approvalComments[
                                            approval.id
                                          ]?.trim() || undefined,
                                      },
                                    );

                                    setApprovalComments((prev) => ({
                                      ...prev,
                                      [approval.id]: "",
                                    }));

                                    const data =
                                      await getContractApprovals(
                                        selectedContractId,
                                      );
                                    setApprovals(data);
                                  } catch (error) {
                                    setError(
                                      error instanceof Error
                                        ? error.message
                                        : t("errors.reject"),
                                    );
                                  } finally {
                                    setUpdatingApprovalId(null);
                                  }
                                }}
                                disabled={updatingApprovalId === approval.id}
                              >
                                {updatingApprovalId === approval.id
                                  ? t("processing")
                                  : t("reject")}
                              </button>
                            </div>
                          </div>
                        )}

                      <p className="mt-3 text-xs text-muted-foreground">
                        {t("updatedAt", {
                          date: formatDate(approval.updatedAt),
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedContract &&
        selectedContract.status === "pending" &&
        (currentUser?.role === "OWNER" || currentUser?.role === "ADMIN") && (
          <div className="rounded-lg border bg-card p-4">
            <div className="mb-3">
              <h2 className="font-semibold">{t("createApproval")}</h2>
              <p className="text-sm text-muted-foreground">
                {t("createApprovalDescription")}
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-end">
              <div className="flex-1">
                <label
                  htmlFor="approver"
                  className="mb-2 block text-sm font-medium"
                >
                  {t("approver")}
                </label>
                <select
                  id="approver"
                  value={selectedApproverId}
                  onChange={(e) => setSelectedApproverId(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="">{t("selectApprover")}</option>

                  {users
                    .filter((user) => user.id !== currentUser?.id)
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name || user.email} - {user.role}
                      </option>
                    ))}
                </select>

                {users.filter((user) => user.id !== currentUser?.id).length ===
                  0 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t("noOtherUsers")}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={!selectedApproverId || creatingApproval}
                onClick={async () => {
                  setCreatingApproval(true);
                  setError("");

                  try {
                    await createApproval(selectedContract.id, {
                      approverId: selectedApproverId,
                    });

                    const data = await getContractApprovals(
                      selectedContract.id,
                    );
                    setApprovals(data);
                    setSelectedApproverId("");
                  } catch (error) {
                    setError(
                      error instanceof Error
                        ? error.message
                        : t("errors.create"),
                    );
                  } finally {
                    setCreatingApproval(false);
                  }
                }}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creatingApproval ? t("creating") : t("createApproval")}
              </button>
            </div>
          </div>
        )}
    </div>
  );
}
