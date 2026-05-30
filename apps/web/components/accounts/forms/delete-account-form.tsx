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
  const [showForce, setShowForce] = useState(false);
  const router = useRouter();
  const handleDelete = async (force = false) => {
    try {
      await api.delete<{ message: string; accountName: string }>(
        `/accounts/${id}?force=${force}`,
      );
      close();
      router.push("/accounts");

      await queryClient.invalidateQueries({ queryKey: ["all-accounts"] });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(error.response?.data?.message ?? "Something went wrong");
        if (error.response?.data?.message.includes("existing transactions")) {
          setShowForce(true);
        }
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
        {showForce ? (
          <Button
            className="bg-red-600 cursor-pointer"
            onClick={() => handleDelete(true)}
          >
            Delete with transactions ?
          </Button>
        ) : (
          <Button
            className="bg-red-600 cursor-pointer"
            onClick={() => handleDelete()}
          >
            Delete
          </Button>
        )}
      </div>
      {serverError && <ErrorText error={serverError} />}
    </>
  );
}

export default DeleteAccountForm;
