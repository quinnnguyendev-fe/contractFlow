"use client";

import { useEffect, useState } from "react";
import type { Contract } from "../lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "../lib/contract-formatters";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  archiveContract,
  getContract,
  updateContractStatus,
} from "@/lib/api/contracts";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CalendarDays,
  FileText,
  Pencil,
  User,
} from "lucide-react";
import {
  contractAuditMetadata,
  contractDetailFieldMetadata,
  contractPeriodMetadata,
  contractStatusMetadata,
} from "../lib/contract-metadata";
import { Link, useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";

interface ContractDetailsProps {
  id: string;
}

type StatusAction =
  | "PENDING"
  | "ACTIVE"
  | "EXPIRED"
  | "TERMINATED"
  | "ARCHIVED";

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

export function ContractDetails({ id }: ContractDetailsProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("ContractDetails");
  const tFields = useTranslations("ContractFields");

  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  useEffect(() => {
    async function loadContract() {
      try {
        setLoading(true);
        setError(null);

        const data = await getContract(id);
        setContract(data);
      } catch (error) {
        console.error("Failed to load contract:", error);
        setError(error instanceof Error ? error.message : t("errors.load"));
      } finally {
        setLoading(false);
      }
    }

    loadContract();
  }, [id, t]);

  async function handleStatusChange(status: StatusAction) {
    try {
      setIsUpdatingStatus(true);
      setStatusError(null);

      const updatedContract = await updateContractStatus(id, status);
      setContract(updatedContract);
    } catch (error) {
      console.error("Failed to update contract status:", error);

      if (error instanceof Error) {
        setStatusError(error.message);
      } else {
        setStatusError(t("errors.updateStatus"));
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleArchive() {
    try {
      setIsDeleting(true);
      setArchiveError(null);

      await archiveContract(id);

      router.push("/contracts");
      router.refresh();
    } catch (error) {
      console.error("Fail to archive contract:", error);

      if (error instanceof Error) {
        setArchiveError(error.message);
      } else {
        setArchiveError(t("errors.archive"));
      }

      setIsDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          <div className="h-8 w-72 animate-pulse rounded bg-muted" />
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        </div>

        <Card>
          <CardHeader>
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                <div className="h-5 w-36 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="max-w-md space-y-4 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="size-6 text-destructive" />
          </div>

          <div>
            <h1 className="text-xl font-semibold">{t("notFound")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {error ?? t("notFoundDescription")}
            </p>
          </div>

          <Link href="/contracts">
            <Button variant="outline">
              <ArrowLeft className="mr-2 size-4" />
              {t("backToContracts")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const status = contractStatusMetadata[contract.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/contracts"
          className="inline-flex w-fit items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="mr-2 size-4" />
          {t("backToContracts")}
        </Link>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">
              {contract.contractNumber}
            </p>
            <Badge variant="outline" className={status.className}>
              {tFields(status.label)}
            </Badge>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {contract.title}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {contract.counterparty}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/contracts/${contract.id}/edit`}>
            <Button variant="outline">
              <Pencil className="mr-2 size-4" />
              {t("editContract")}
            </Button>
          </Link>

          {["active", "expired", "terminated"].includes(contract.status) && (
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button variant="outline">
                    <Archive className="mr-2 size-4" />
                    {t("archive")}
                  </Button>
                }
              />

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t("archiveTitle")}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("archiveDescription")} <strong>{contract.title}</strong>
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleArchive}
                    disabled={isDeleting}
                  >
                    {isDeleting ? t("archiving") : t("archiveContract")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {archiveError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {archiveError}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            {t("generalInformation")}
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contractDetailFieldMetadata.map((field) => (
            <DetailItem
              key={field.name}
              label={tFields(field.label)}
              value={contract[field.name]}
            />
          ))}

          <DetailItem
            label={tFields("status")}
            value={
              <Badge variant="outline" className={status.className}>
                {tFields(status.label)}
              </Badge>
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="size-5" />
            {t("contractPeriod")}
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 sm:grid-cols-2">
          {contractPeriodMetadata.map((field) => (
            <DetailItem
              key={field.name}
              label={tFields(field.label)}
              value={contract[field.name]}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="size-5" />
            {t("auditInformation")}
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 sm:grid-cols-2">
          {contractAuditMetadata.map((field) => (
            <DetailItem
              key={field.name}
              label={tFields(field.label)}
              value={
                field.format === "date"
                  ? formatDate(contract[field.name], locale)
                  : contract[field.name]
              }
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("contractActions")}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {contract.status === "draft" && (
              <Button
                variant="outline"
                onClick={() => handleStatusChange("PENDING")}
                disabled={isUpdatingStatus}
              >
                {isUpdatingStatus ? t("updating") : t("submitForApproval")}
              </Button>
            )}

            {contract.status === "pending" && (
              <Button
                onClick={() => handleStatusChange("ACTIVE")}
                disabled={isUpdatingStatus}
              >
                {isUpdatingStatus ? t("activating") : t("activateContract")}
              </Button>
            )}

            {contract.status === "active" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange("EXPIRED")}
                  disabled={isUpdatingStatus}
                >
                  {isUpdatingStatus ? t("updating") : t("markAsExpired")}
                </Button>

                <Button
                  variant="destructive"
                  onClick={() => handleStatusChange("TERMINATED")}
                  disabled={isUpdatingStatus}
                >
                  {isUpdatingStatus ? t("updating") : t("terminateContract")}
                </Button>
              </>
            )}
          </div>

          {statusError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {statusError}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
