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
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  createTransactionSchema,
  createTransactionData,
} from "@/lib/schemas/transaction.schema";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllAccounts } from "@/lib/api/accounts";
import { useAuth } from "@/context/auth-context";
import { getCategories } from "@/lib/api/transactions";
// import { Calendar } from "@/components/ui/calendar";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { format } from "date-fns";

function AddTransactionForm({
  close,
  id,
  data,
}: {
  close: () => void;
  id?: string;
  data?:
    | {
        id: string;
        accountName: string;
        balance: string;
        userId: string;
        createdAt: string;
      }
    | undefined;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { isInitialized, accessToken } = useAuth();
  const [customCategory, setCustomCategory] = useState(false);
  const { data: accountData } = useQuery({
    queryKey: ["all-accounts"],
    queryFn: async () => getAllAccounts(),
    enabled: isInitialized && !!accessToken,
  });
  const { data: categories } = useQuery({
    queryKey: ["category"],
    queryFn: async () => getCategories(),
    enabled: isInitialized && !!accessToken,
  });

  const toLocalDateTimeString = (date: Date) => {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  };
  const form = useForm<createTransactionData>({
    resolver: zodResolver(createTransactionSchema),
    defaultValues: {
      accountId: id ? id : "",
      description: "",
      amount: undefined,
      transactionType: undefined,
      category: "",
      createdAt: undefined,
    },
    mode: "onSubmit",
  });

  const onSubmit = async (data: createTransactionData) => {
    try {
      const accountId = id ?? data.accountId;
      await api.post<{ message: string; transaction: string }>(
        `accounts/${accountId}/transactions`,
        data,
      );
      close();

      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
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
        id="create-transaction-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <FieldGroup>
          {!id ? (
            <Controller
              name="accountId"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account">Account</FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="w-45">
                      <SelectValue placeholder="Select Account"></SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {accountData?.map((account) => (
                          <SelectItem value={account.id} key={account.id}>
                            {account.accountName}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]}></FieldError>
                  )}
                </Field>
              )}
            />
          ) : (
            <Controller
              name="accountId"
              disabled
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account">Account</FieldLabel>
                  <Input
                    {...field}
                    id="account"
                    aria-invalid={fieldState.invalid}
                    placeholder="account"
                    className="h-10"
                    value={data?.accountName}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]}></FieldError>
                  )}
                </Field>
              )}
            />
          )}
          <Controller
            name="description"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="description">Description</FieldLabel>

                <Input
                  {...field}
                  id="description"
                  aria-invalid={fieldState.invalid}
                  placeholder="Description"
                  className="h-10"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]}></FieldError>
                )}
              </Field>
            )}
          />
          <Controller
            name="amount"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="amount">Amount</FieldLabel>
                <div className="relative">
                  <Input
                    id="amount"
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
          <Controller
            name="transactionType"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="transaction-type">
                  Transaction type
                </FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Type"></SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={"INCOME"}>INCOME</SelectItem>
                      <SelectItem value={"EXPENSE"}>EXPENSE</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]}></FieldError>
                )}
              </Field>
            )}
          />
          <Controller
            name="category"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="category">Category</FieldLabel>

                <Select
                  onValueChange={(value) => {
                    if (value === "other") {
                      setCustomCategory(true);
                      field.onChange("");
                    } else {
                      setCustomCategory(false);
                      field.onChange(value);
                    }
                  }}
                  value={customCategory ? "other" : field.value}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Type"></SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {categories?.map((category) => (
                        <SelectItem value={category} key={category}>
                          {category}
                        </SelectItem>
                      ))}
                      <SelectItem value="other">
                        Other (type your own)
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]}></FieldError>
                )}
                {customCategory && (
                  <Input placeholder="Enter custom category" {...field} />
                )}
              </Field>
            )}
          />

          <Controller
            name="createdAt"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>
                  Created At - (Leave empty for automatic current Date)
                </FieldLabel>
                <Input
                  type="datetime-local"
                  className="h-10 text-white"
                  value={
                    field.value
                      ? toLocalDateTimeString(new Date(field.value))
                      : ""
                  }
                  onChange={(e) =>
                    field.onChange(new Date(e.target.value).toISOString())
                  }
                  max={toLocalDateTimeString(new Date())}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          {/* <Controller
            name="createdAt"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Date</FieldLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button className="w-full justify-start bg-transparent h-10 border border-white cursor-pointer">
                      {field.value
                        ? format(new Date(field.value), "PPP")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      captionLayout="dropdown"
                      selected={field.value ? new Date(field.value) : undefined}
                      onSelect={(date) => field.onChange(date?.toISOString())}
                      disabled={(date) => date > new Date()}
                      className="border border-white rounded-md"
                    />
                  </PopoverContent>
                </Popover>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]}></FieldError>
                )}
              </Field>
            )}
          /> */}
        </FieldGroup>

        {serverError && <ErrorText error={serverError} />}
      </form>
      <Field>
        <Button
          type="submit"
          className="w-full cursor-pointer hover:bg-[#8B1515] h-10"
          disabled={isSubmitting}
          form="create-transaction-form"
        >
          {isSubmitting ? "Creating Transaction" : "Create Transaction"}
        </Button>
      </Field>
    </>
  );
}

export default AddTransactionForm;
