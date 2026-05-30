import { Button } from "@/components/ui/button";
import React, { useState } from "react";
import api from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ErrorText } from "@/components/ui/error-text";
import { useRouter } from "next/navigation";

function DeleteAccountForm({ close, id }: { close: () => void; id: string }) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();
  const handleDelete = async () => {
    try {
      await api.delete<{ message: string; accountName: string }>(
        `/accounts/${id}`,
      );
      close();
      router.push("/accounts");

      await queryClient.invalidateQueries({ queryKey: ["all-accounts"] });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(error.response?.data?.message ?? "Something went wrong");
      } else {
        setServerError("Something went wrong ");
      }
    }
  };
  return (
    <>
      <div className="flex gap-3 justify-end mt-4">
        <Button
          variant="outline"
          onClick={close}
          className="text-black cursor-pointer"
        >
          Cancel
        </Button>
        <Button className="bg-red-600 cursor-pointer" onClick={handleDelete}>
          Delete
        </Button>
      </div>
      {serverError && <ErrorText error={serverError} />}
    </>
  );
}

export default DeleteAccountForm;
