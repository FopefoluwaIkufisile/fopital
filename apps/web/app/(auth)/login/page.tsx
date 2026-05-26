"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormData, loginSchema } from "@/lib/schemas/auth.schema";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldLabel,
  FieldGroup,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const LoginPage = () => {
  const { setAccessToken } = useAuth();
  const router = useRouter();
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onChange",
  });

  const onSubmit = async (data: LoginFormData) => {
    console.log("onSubmit called", data);
    try {
      const response = await api.post<{ accessToken: string }>(
        "auth/login",
        data,
      );
      setAccessToken(response.data.accessToken);
      router.push("/dashboard");
      console.log(response);
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <div className="border-2 border-red-500   w-full max-w-5xl">
      <div className="flex flex-col">
        <div className="text-center">Sign In</div>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 w-full border-2 border-green-400 mx-auto max-w-md "
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="test@example.com"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]}></FieldError>
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input
                    {...field}
                    id="password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]}></FieldError>
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <Button type="submit" className="w-full cursor-pointer">
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
