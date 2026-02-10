"use client";

import { useParams } from "next/navigation";
import { BankForm } from "../../../components/BankForm";
import { useBanks } from "../../../context/BankContext";

export default function EditBankPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { banks, getBankById, updateBank, deleteBank } = useBanks();

  const bank = id ? getBankById(id) : undefined;

  if (!bank) {
    if (banks.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
          Loading bank…
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-700/60 dark:bg-red-950/40 dark:text-red-200">
          Bank not found. It may have been deleted or your data might have been cleared.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BankForm
        mode="edit"
        initialBank={bank}
        onSubmit={async (data) => {
          updateBank(bank.id, data);
        }}
        onDelete={() => {
          deleteBank(bank.id);
        }}
      />
    </div>
  );
}

