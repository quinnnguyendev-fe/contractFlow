import { Button } from "@/components/ui/button";
import { ContractForm } from "@/features/contracts/components/contract-form";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

export default async function NewContractPage() {
  const t = await getTranslations("NewContract");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="mb-4 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>

          <Link href="/contracts">
            <Button variant="outline">{t("cancel")}</Button>
          </Link>
        </div>
      </div>

      <ContractForm mode="create" />
    </div>
  );
}
