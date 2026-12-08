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
    label: "contractNumber",
    type: "text",
    placeholder: "contractNumberPlaceholder",
    required: true,
    readOnlyOnEdit: true,
    validation: {
      required: "contractNumberRequired",
    },
  },
  {
    name: "title",
    label: "contractTitle",
    type: "text",
    placeholder: "contractTitlePlaceholder",
    required: true,
    validation: {
      required: "contractTitleRequired",
    },
  },
  {
    name: "counterparty",
    label: "counterparty",
    type: "text",
    placeholder: "counterpartyPlaceholder",
    required: true,
    validation: {
      required: "counterpartyRequired",
    },
  },
  {
    name: "contractType",
    label: "contractType",
    type: "text",
    placeholder: "contractTypePlaceholder",
    required: true,
    validation: {
      required: "contractTypeRequired",
    },
  },
  {
    name: "value",
    label: "contractValue",
    type: "number",
    placeholder: "contractValuePlaceholder",
    required: true,
    min: 0,
    step: "0.01",
    validation: {
      required: "contractValueRequired",
    },
  },
  {
    name: "currency",
    label: "currency",
    type: "text",
    placeholder: "currencyPlaceholder",
    required: true,
    validation: {
      required: "currencyRequired",
    },
  },
  {
    name: "startDate",
    label: "startDate",
    type: "date",
    required: true,
    validation: {
      required: "startDateRequired",
    },
  },
  {
    name: "endDate",
    label: "endDate",
    type: "date",
    required: true,
    validation: {
      required: "endDateRequired",
    },
  },
] satisfies ContractFieldMetadata[];

export const contractTableMetadata: ContractColumnMetadata[] = [
  {
    key: "contract",
    label: "contract",
    className: "max-w-64 pl-5 sm:pl-6",
  },
  {
    key: "counterparty",
    label: "counterparty",
    className: "max-w-48 truncate",
  },
  {
    key: "status",
    label: "status",
  },
  {
    key: "value",
    label: "contractValue",
    align: "right",
    className: "whitespace-nowrap font-medium tabular-nums",
  },
  {
    key: "startDate",
    label: "startDate",
    className: "whitespace-nowrap text-muted-foreground",
  },
  {
    key: "endDate",
    label: "endDate",
    className: "whitespace-nowrap pr-5 text-muted-foreground sm:pr-6",
  },
];

export const contractStatusOptions = [
  { label: "allStatuses", value: "all" },
  { label: "draft", value: "draft" },
  { label: "pending", value: "pending" },
  { label: "active", value: "active" },
  { label: "expired", value: "expired" },
  { label: "terminated", value: "terminated" },
  { label: "archived", value: "archived" },
] satisfies {
  label: string;
  value: ContractStatus | "all";
}[];

export const contractValidationMetadata: ContractValidationMetadata[] = [
  {
    name: "value",
    rule: "min",
    value: 0,
    message: "contractValueMinError",
  },
  {
    name: "endDate",
    rule: "dateAfter",
    compareWith: "startDate",
    message: "endDateValidationError",
  },
];

export const contractStatusMetadata: Record<ContractStatus, ContractStatusMetadata> = {
  draft: {
    label: "draft",
    className:
      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  pending: {
    label: "pending",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
  },
  active: {
    label: "active",
    className:
      "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400",
  },
  expired: {
    label: "expired",
    className:
      "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-400",
  },
  terminated: {
    label: "terminated",
    className:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400",
  },
  archived: {
    label: "archived",
    className:
      "border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400",
  },
};

export const contractValueMetadata: ContractValueMetadata = {
  currencyField: "currency",
};

export const contractDetailFieldMetadata: ContractDetailFieldMetadata[] = [
  { name: "contractNumber", label: "contractNumber" },
  { name: "title", label: "contractTitle" },
  { name: "counterparty", label: "counterparty" },
  { name: "contractType", label: "contractType" },
];

export const contractPeriodMetadata: ContractPeriodMetadata[] = [
  { name: "startDate", label: "startDate" },
  { name: "endDate", label: "endDate" },
];

export const contractAuditMetadata: ContractAuditMetadata[] = [
  {
    name: "createdAt",
    label: "createdAt",
    format: "date",
  },
  {
    name: "updatedAt",
    label: "updatedAt",
    format: "date",
  },
];
