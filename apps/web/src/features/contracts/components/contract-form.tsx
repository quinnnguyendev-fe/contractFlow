"use client";

import { useState } from "react";
import type { CreateContractInput } from "../lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { createContract, updateContract } from "@/lib/api/contracts";
import { AlertCircle } from "lucide-react";
import {
  contractFormMetadata,
  contractValidationMetadata,
  type ContractFieldMetadata,
} from "../lib/contract-metadata";

interface ContractFormProps {
  mode: "create" | "edit";
  contractId?: string;
  initialValues?: CreateContractInput;
}

const initialFormData: CreateContractInput = {
  contractNumber: "",
  title: "",
  counterparty: "",
  contractType: "",
  value: 0,
  currency: "USD",
  startDate: "",
  endDate: "",
};

type ContractFormErrors = Partial<Record<keyof CreateContractInput, string>>;

export function ContractForm({
  mode,
  contractId,
  initialValues,
}: ContractFormProps) {
  const [formData, setFormData] = useState<CreateContractInput>({
    ...initialFormData,
    ...initialValues,
    contractType: initialValues?.contractType || "",
  });
  const [errors, setErrors] = useState<ContractFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const router = useRouter();
  const t = useTranslations("ContractForm");
  const tFields = useTranslations("ContractFields");
  const tPlaceholders = useTranslations("ContractForm.placeholders");
  const tValidation = useTranslations("ContractForm.validation");

  function handleChange(
    field: keyof CreateContractInput,
    value: string | number,
  ) {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));

    setSubmitError(null);
  }

  function validateForm(): boolean {
    const nextErrors: ContractFormErrors = {};

    for (const field of contractFormMetadata) {
      const value = formData[field.name];

      const isEmpty =
        typeof value === "string"
          ? !value.trim()
          : value === null || value === undefined;

      if (field.required && isEmpty) {
        nextErrors[field.name] = field.validation?.required
          ? tValidation(field.validation.required)
          : tValidation("required");
      }
    }

    for (const rule of contractValidationMetadata) {
      const value = formData[rule.name];

      if (rule.rule === "min") {
        if (typeof value !== "number" || value <= (rule.value ?? 0)) {
          nextErrors[rule.name] = tValidation(rule.message);
        }
      }

      if (rule.rule === "dateAfter" && rule.compareWith) {
        const compareValue = formData[rule.compareWith];

        if (
          typeof value === "string" &&
          typeof compareValue === "string" &&
          value &&
          compareValue &&
          value < compareValue
        ) {
          nextErrors[rule.name] = tValidation(rule.message);
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || !validateForm()) return;

    if (mode === "edit" && !contractId) {
      setSubmitError(t("errors.missingContractId"));
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      if (mode === "edit" && contractId) {
        await updateContract(contractId, {
          title: formData.title.trim(),
          counterparty: formData.counterparty.trim(),
          contractType: formData.contractType.trim(),
          value: formData.value,
          currency: formData.currency,
          startDate: formData.startDate,
          endDate: formData.endDate,
        });

        router.push(`/contracts/${contractId}`);
      } else {
        await createContract({
          contractNumber: formData.contractNumber.trim(),
          title: formData.title.trim(),
          counterparty: formData.counterparty.trim(),
          contractType: formData.contractType.trim(),
          value: formData.value,
          currency: formData.currency,
          startDate: formData.startDate,
          endDate: formData.endDate,
        });

        router.push("/contracts");
      }

      router.refresh();
    } catch (error) {
      console.error(
        `Failed to ${mode === "edit" ? "update" : "create"} contract:`,
        error,
      );

      setSubmitError(
        error instanceof Error
          ? error.message
          : mode === "edit"
            ? t("errors.update")
            : t("errors.create"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function renderError(field: keyof CreateContractInput) {
    if (!errors[field]) return null;

    return (
      <p className="text-sm text-destructive" role="alert">
        {errors[field]}
      </p>
    );
  }

  function renderField(field: ContractFieldMetadata) {
    const value = formData[field.name];

    return (
      <div key={field.name} className="space-y-2">
        <Label htmlFor={field.name}>{tFields(field.label)}</Label>
        <Input
          id={field.name}
          type={field.type}
          required={field.required}
          value={value}
          placeholder={
            field.placeholder ? tPlaceholders(field.placeholder) : undefined
          }
          readOnly={mode === "edit" && field.readOnlyOnEdit}
          min={field.min}
          step={field.step}
          aria-invalid={Boolean(errors[field.name])}
          onChange={(e) => {
            const nextValue =
              field.type === "number" ? Number(e.target.value) : e.target.value;
            handleChange(field.name, nextValue);
          }}
        />
        {renderError(field.name)}
      </div>
    );
  }

  return (
    <form className="space-y-8" onSubmit={handleSubmit} noValidate>
      <div className="grid gap-6 md:grid-cols-2">
        {contractFormMetadata.map(renderField)}
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <div className="flex justify-end gap-3 border-t pt-6">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => router.back()}
        >
          {t("cancel")}
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? mode === "edit"
              ? t("saving")
              : t("creating")
            : mode === "edit"
              ? t("saveChanges")
              : t("createContract")}
        </Button>
      </div>
    </form>
  );
}
