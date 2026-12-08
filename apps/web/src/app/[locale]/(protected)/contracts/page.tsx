import { Button } from "@/components/ui/button";
import { ContractsList } from "@/features/contracts/components/contracts-list";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

export default async function ContractsPage() {
  const t = await getTranslations("Contracts");

  return (
    <>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>

        <p className="text-muted-foreground">{t("description")}</p>
      </div>

      <div className="mt-2">
        <Link href="/contracts/new">
          <Button>{t("createContract")}</Button>
        </Link>
      </div>

      <ContractsList />
    </>
  );
}
