"use client";

import { useMemo, useState } from "react";
import type { Contract, ContractStatus } from "../lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  type ContractColumnMetadata,
  contractStatusMetadata,
  contractStatusOptions,
  contractTableMetadata,
  contractValueMetadata,
} from "../lib/contract-metadata";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "../lib/contract-formatters";

interface ContractsTableProps {
  contracts: Contract[];
}

const PAGE_SIZE = 5;

function formatCurrency(
  value: number,
  currency: string,
  locale: string = "en",
) {
  const intlLocale = locale === "vi" ? "vi-VN" : "en-US";

  try {
    return new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${value.toLocaleString(intlLocale)} ${currency}`;
  }
}

function renderContractCell(
  contract: Contract,
  column: ContractColumnMetadata,
  locale: string,
  t: ReturnType<typeof useTranslations<"Contracts">>,
) {
  switch (column.key) {
    case "contract":
      return (
        <div className="space-y-1">
          <Link
            href={`/contracts/${contract.id}`}
            className="font-medium hover:text-primary hover:underline"
          >
            {contract.title}
          </Link>
          <p className="text-xs text-muted-foreground">
            {contract.contractNumber}
          </p>
        </div>
      );

    case "counterparty":
      return contract.counterparty;

    case "status":
      const statusStyle = contractStatusMetadata[contract.status];
      return (
        <Badge variant="outline" className={statusStyle.className}>
          {t(`status.${contract.status}`)}
        </Badge>
      );

    case "value":
      return formatCurrency(
        contract.value,
        contract[contractValueMetadata.currencyField],
        locale,
      );

    case "startDate":
      return formatDate(contract.startDate, locale);

    case "endDate":
      return formatDate(contract.endDate, locale);

    default:
      return null;
  }
}

export function ContractsTable({ contracts }: ContractsTableProps) {
  const locale = useLocale();
  const t = useTranslations("Contracts");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContractStatus | "all">(
    "all",
  );
  const [currentPage, setCurrentPage] = useState(1);

  const filteredContracts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return contracts.filter((contract) => {
      const matchesSearch = [
        contract.title,
        contract.contractNumber,
        contract.counterparty,
      ].some((value) => value.toLowerCase().includes(normalizedSearch));

      const matchesStatus =
        statusFilter === "all" || contract.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [contracts, search, statusFilter]);

  const totalPages = Math.ceil(filteredContracts.length / PAGE_SIZE);
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedContracts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

    return filteredContracts.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredContracts, safeCurrentPage]);

  const startResult =
    filteredContracts.length === 0 ? 0 : (safeCurrentPage - 1) * PAGE_SIZE + 1;

  const endResult = Math.min(
    safeCurrentPage * PAGE_SIZE,
    filteredContracts.length,
  );

  return (
    <Card className="mt-6 overflow-hidden">
      <CardHeader className="gap-4 border-b bg-muted/20 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">{t("tableTitle")}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("tableDescription")}
            </p>
          </div>

          <Badge variant="secondary" className="w-fit">
            {t("totalCount", { count: contracts.length })}
          </Badge>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t("searchPlaceholder")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              aria-label={t("searchLabel")}
              className="pl-9"
            />
          </div>

          <div className="relative sm:w-48">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as ContractStatus | "all");
                setCurrentPage(1);
              }}
              aria-label={t("statusFilterLabel")}
              className="h-9 w-full appearance-none rounded-md border border-input bg-background py-1 pl-9 pr-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {contractStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value === "all"
                    ? t("status.all")
                    : t(`status.${option.value}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-0">
        <div className="flex items-center justify-between px-5 pt-4 sm:px-6">
          <p className="text-sm text-muted-foreground">
            {t("showingResults", {
              start: startResult,
              end: endResult,
              total: filteredContracts.length,
            })}
          </p>

          {(search || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setCurrentPage(1);
              }}
              className="text-sm font-medium text-primary hover:underline"
            >
              {t("clearFilters")}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-muted/40">
              <tr className="border-y text-left">
                {contractTableMetadata
                  .filter((column) => column.visible !== false)
                  .map((column) => (
                    <th
                      key={column.key}
                      className={`h-12 px-4 font-medium text-muted-foreground ${column.align === "right" ? "text-right" : ""}`}
                    >
                      {t(`columns.${column.key}`)}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {paginatedContracts.length > 0 ? (
                paginatedContracts.map((contract) => (
                  <tr
                    key={contract.id}
                    className="border-b transition-colors last:border-0 hover:bg-muted/30"
                  >
                    {contractTableMetadata
                      .filter((column) => column.visible !== false)
                      .map((column) => (
                        <td
                          key={column.key}
                          className={`p-4 ${column.align === "right" ? "text-right" : ""} ${column.className ?? ""}`}
                        >
                          {renderContractCell(contract, column, locale, t)}
                        </td>
                      ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={
                      contractTableMetadata.filter(
                        (column) => column.visible !== false,
                      ).length
                    }
                    className="px-6 py-16"
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                        <FileText className="size-6 text-muted-foreground" />
                      </div>
                      <p className="mt-4 font-medium">{t("noResultsTitle")}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {t("noResultsDescription")}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-muted-foreground">
            {t("pageInfo", {
              current: safeCurrentPage,
              total: Math.max(totalPages, 1),
            })}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={safeCurrentPage === 1}
              className="inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
              {t("previous")}
            </button>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={safeCurrentPage >= totalPages}
              className="inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
            >
              {t("next")}
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
