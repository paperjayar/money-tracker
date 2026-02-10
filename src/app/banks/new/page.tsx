"use client";

import { BankForm } from "../../../components/BankForm";
import { useBanks } from "../../../context/BankContext";

export default function NewBankPage() {
  const { addBank } = useBanks();

  return (
    <div className="space-y-4">
      <BankForm
        mode="create"
        onSubmit={async (data) => {
          // In this simple setup addBank is synchronous and shouldn't fail,
          // but this stays async-friendly in case validation or IO is added later.
          addBank(data);
        }}
      />
    </div>
  );
}

