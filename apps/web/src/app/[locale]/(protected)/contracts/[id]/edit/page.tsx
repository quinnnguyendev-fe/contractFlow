import { EditContract } from "@/features/contracts/components/edit-contract";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

interface EditContractPageProps {
  params: Promise<{ id: string }>;
}

async function EditContractContent({ params }: EditContractPageProps) {
  const { id } = await params;
  return <EditContract contractId={id} />;
}

export default async function EditContractPage({
  params,
}: EditContractPageProps) {
  const t = await getTranslations("EditContract");

  return (
    <Suspense fallback={<p>{t("loading")}</p>}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>

        <EditContractContent params={params} />
      </div>
    </Suspense>
  );
}
