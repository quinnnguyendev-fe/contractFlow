import type { ContractStatus, CreateContractInput } from "./types";

export type ContractFieldType = "text" | "number" | "date";

export interface ContractFieldMetadata {
  name: keyof CreateContractInput;
  label: string;
  type: ContractFieldType;
  placeholder?: string;
  required?: boolean;
  readOnlyOnEdit?: boolean;
  min?: number;
  step?: string;
  validation?: {
    required?: string;
  };
}

export interface ContractValidationMetadata {
  name: keyof CreateContractInput;
  rule: "min" | "dateAfter";
  value?: number;
  compareWith?: keyof CreateContractInput;
  message: string;
}

export interface ContractColumnMetadata {
  key:
    | "contract"
    | "counterparty"
    | "status"
    | "value"
    | "startDate"
    | "endDate";
  label: string;
  align?: "left" | "right";
  visible?: boolean;
  className?: string;
}

export interface ContractStatusMetadata {
  label: string;
  className: string;
}

export interface ContractValueMetadata {
  currencyField: "currency";
}

export interface ContractDetailFieldMetadata {
  name: "contractNumber" | "title" | "counterparty" | "contractType";
  label: string;
}

export interface ContractPeriodMetadata {
  name: "startDate" | "endDate";
  label: string;
}

export interface ContractAuditMetadata {
  name: "createdAt" | "updatedAt";
  label: string;
  format: "date";
}

export const contractFormMetadata = [
  {
    name: "contractNumber",
    label: "Contract Number",
    type: "text",
    placeholder: "e.g CTR-2026-001",
    required: true,
    readOnlyOnEdit: true,
    validation: {
      required: "Contract number is required",
    },
  },
  {
    name: "title",
    label: "Contract Title",
    type: "text",
    placeholder: "e.g. Software Development Agreement",
    required: true,
    validation: {
      required: "Contract title is required",
    },
  },
  {
    name: "counterparty",
    label: "Counterparty",
    type: "text",
    placeholder: "Enter company or partner name",
    required: true,
    validation: {
      required: "Counterparty is required",
    },
  },
  {
    name: "contractType",
    label: "Contract Type",
    type: "text",
    placeholder: "e.g. Service Agreement",
    required: true,
    validation: {
      required: "Contract type is required",
    },
  },
  {
    name: "value",
    label: "Contract Value",
    type: "number",
    placeholder: "Enter contract value",
    required: true,
    min: 0,
    step: "0.01",
    validation: {
      required: "Contract value is required",
    },
  },
  {
    name: "currency",
    label: "Currency",
    type: "text",
    placeholder: "e.g. USD",
    required: true,
    validation: {
      required: "Currency is required",
    },
  },
  {
    name: "startDate",
    label: "Start Date",
    type: "date",
    required: true,
    validation: {
      required: "Start date is required",
    },
  },
  {
    name: "endDate",
    label: "End Date",
    type: "date",
    required: true,
    validation: {
      required: "End date is required",
    },
  },
] satisfies ContractFieldMetadata[];

export const contractTableMetadata: ContractColumnMetadata[] = [
  {
    key: "contract",
    label: "Contract",
    className: "max-w-64 pl-5 sm:pl-6",
  },
  {
    key: "counterparty",
    label: "Counterparty",
    className: "max-w-48 truncate",
  },
  {
    key: "status",
    label: "Status",
  },
  {
    key: "value",
    label: "Contract Value",
    align: "right",
    className: "whitespace-nowrap font-medium tabular-nums",
  },
  {
    key: "startDate",
    label: "Start Date",
    className: "whitespace-nowrap text-muted-foreground",
  },
  {
    key: "endDate",
    label: "End Date",
    className: "whitespace-nowrap pr-5 text-muted-foreground sm:pr-6",
  },
];

export const contractStatusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "Expired", value: "expired" },
  { label: "Terminated", value: "terminated" },
  { label: "Archived", value: "archived" },
] satisfies {
  label: string;
  value: ContractStatus | "all";
}[];

export const contractValidationMetadata: ContractValidationMetadata[] = [
  {
    name: "value",
    rule: "min",
    value: 0,
    message: "Contract value must be greater than 0",
  },
  {
    name: "endDate",
    rule: "dateAfter",
    compareWith: "startDate",
    message: "End date cannot be before start date",
  },
];

export const contractStatusMetadata: Record<
  ContractStatus,
  ContractStatusMetadata
> = {
  draft: {
    label: "Draft",
    className:
      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  pending: {
    label: "Pending",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
  },
  active: {
    label: "Active",
    className:
      "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400",
  },
  expired: {
    label: "Expired",
    className:
      "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-400",
  },
  terminated: {
    label: "Terminated",
    className:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400",
  },
  archived: {
    label: "Archived",
    className:
      "border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400",
  },
};

export const contractValueMetadata: ContractValueMetadata = {
  currencyField: "currency",
};

export const contractDetailFieldMetadata: ContractDetailFieldMetadata[] = [
  { name: "contractNumber", label: "Contract Number" },
  { name: "title", label: "Contract Title" },
  { name: "counterparty", label: "Counterparty" },
  { name: "contractType", label: "Contract Type" },
];

export const contractPeriodMetadata: ContractPeriodMetadata[] = [
  { name: "startDate", label: "Start Date" },
  { name: "endDate", label: "End Date" },
];

export const contractAuditMetadata: ContractAuditMetadata[] = [
  {
    name: "createdAt",
    label: "Created At",
    format: "date",
  },
  {
    name: "updatedAt",
    label: "Updated At",
    format: "date",
  },
];
