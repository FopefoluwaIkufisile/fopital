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
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { EyeOff, Eye } from "lucide-react";
import axios from "axios";
import { LeftWelcomeScreen } from "@/components/shared/left-welcome-screen";
import Link from "next/link";

const LoginPage = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { setAccessToken } = useAuth();
  const router = useRouter();
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onChange",
  });

  const {
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = form;

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await api.post<{ accessToken: string }>(
        "/auth/login",
        data,
      );
      setAccessToken(response.data.accessToken);
      router.push("/dashboard");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(error.response?.data?.message ?? "Something went wrong");
      } else {
        setServerError("Something went wrong ");
      }
    }
  };

  return (
    <div className=" w-full min-h-screen grid grid-cols-1 lg:grid-cols-[55%_45%] text-white ">
      <LeftWelcomeScreen />
      <div
        className="flex flex-col justify-center items-center gap-10 px-16 py-12 border-l border-[#1A1A1A]
 "
      >
        <h1 className="text-center text-3xl font-bold">Sign In</h1>
        <div className="space-y-5 w-full mx-auto max-w-sm ">
          <form
            id="login-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FieldGroup>
              <Controller
                name="email"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>

                    <Input
                      {...field}
                      id="email"
                      aria-invalid={fieldState.invalid}
                      placeholder="test@example.com"
                      className="h-10"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]}></FieldError>
                    )}
                  </Field>
                )}
              />
              <Controller
                name="password"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        aria-invalid={fieldState.invalid}
                        placeholder="password"
                        className="h-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]}></FieldError>
                    )}
                  </Field>
                )}
              />
            </FieldGroup>

            {serverError && (
              <div className="w-full">
                <p
                  role="alert"
                  aria-live="assertive"
                  className="w-full rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 flex items-center justify-center"
                >
                  {serverError}
                </p>
              </div>
            )}
          </form>
          <Field>
            <Button
              type="submit"
              className="w-full cursor-pointer hover:bg-[#8B1515] h-10"
              disabled={isSubmitting}
              form="login-form"
            >
              {isSubmitting ? "Signing In" : "Sign in"}
            </Button>
            <FieldDescription>
              Dont have an account ?{" "}
              <Link href={"/register"} className="text-[#8B1515]">
                Register
              </Link>
            </FieldDescription>
          </Field>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
