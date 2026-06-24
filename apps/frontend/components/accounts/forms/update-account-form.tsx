import { ErrorText } from "@/components/ui/error-text";
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";
import axios from "axios";
import { Controller, useForm } from "react-hook-form";
import {
  updateAccountData,
  updateAccountSchema,
} from "@/lib/schemas/account.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

function UpdateAccountForm({
  close,
  id,
  data,
}: {
  close: () => void;
  id: string;
  data:
    | {
        accountName: string;
        balance: string;
        userId: string;
        createdAt: string;
      }
    | undefined;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const form = useForm<updateAccountData>({
    resolver: zodResolver(updateAccountSchema),
    defaultValues: {
      accountName: data?.accountName ?? "",
      balance: data?.balance ? parseFloat(data?.balance) : undefined,
    },
    mode: "onChange",
  });

  const onSubmit = async (data: updateAccountData) => {
    try {
      await api.patch<{ message: string; accountName: string }>(
        `/accounts/${id}`,
        data,
      );
      close();

      await queryClient.invalidateQueries({ queryKey: ["all-accounts"] });
      await queryClient.invalidateQueries({
        queryKey: ["account-details", id],
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(error.response?.data?.message ?? "Something went wrong");
      } else {
        setServerError("Something went wrong ");
      }
    }
  };

  const {
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = form;

  return (
    <>
      <form
        id="update-account-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <FieldGroup>
          <Controller
            name="accountName"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="account-name">Account Name</FieldLabel>

                <Input
                  {...field}
                  id="account-name"
                  aria-invalid={fieldState.invalid}
                  placeholder="Account Name"
                  className="h-10"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]}></FieldError>
                )}
              </Field>
            )}
          />
          <Controller
            name="balance"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="balance">Balance</FieldLabel>
                <div className="relative">
                  <Input
                    id="balance"
                    type="number"
                    step="0.01"
                    min="0"
                    value={field.value ?? ""}
                    aria-invalid={fieldState.invalid}
                    placeholder="100"
                    className="h-10"
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? undefined : parseFloat(val));
                    }}
                  />
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]}></FieldError>
                )}
              </Field>
            )}
          />
        </FieldGroup>

        {serverError && <ErrorText error={serverError} />}
      </form>
      <Field>
        <Button
          type="submit"
          className="w-full cursor-pointer hover:bg-[#8B1515] h-10"
          disabled={isSubmitting}
          form="update-account-form"
        >
          {isSubmitting ? "Updating Account" : "Edit Account"}
        </Button>
      </Field>
    </>
  );
}

export default UpdateAccountForm;
