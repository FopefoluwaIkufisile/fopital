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
import { ErrorText } from "@/components/ui/error-text";
import Image from "next/image";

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
        setServerError("Something went wrong");
      }
    }
  };

  return (
    <div className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-[55%_45%] bg-background text-foreground selection:bg-primary/20">
      <LeftWelcomeScreen />

      <div className="flex flex-col justify-center items-center px-8 sm:px-16 py-12 border-l border-border/40 bg-background/50 backdrop-blur-xs">
        <div className="w-full max-w-xs mx-auto space-y-6">
          <div className="space-y-1 text-left">
            <h1 className="text-xl font-bold tracking-tight">Sign In</h1>
            <p className="text-xs text-muted-foreground">
              Enter your credentials to access your financial tools.
            </p>
          </div>

          <form
            id="login-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3.5"
          >
            <FieldGroup className="space-y-3">
              <Controller
                name="email"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="space-y-1"
                  >
                    <FieldLabel
                      htmlFor="email"
                      className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                    >
                      Email
                    </FieldLabel>
                    <Input
                      {...field}
                      id="email"
                      type="email"
                      aria-invalid={fieldState.invalid}
                      placeholder="name@example.com"
                      className="h-9 text-xs bg-background/40 border-border/60 focus-visible:ring-1 focus-visible:ring-primary"
                    />
                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                        className="text-[11px]"
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <FieldLabel
                        htmlFor="password"
                        className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                      >
                        Password
                      </FieldLabel>
                    </div>
                    <div className="relative">
                      <Input
                        {...field}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        aria-invalid={fieldState.invalid}
                        placeholder="••••••••"
                        className="h-9 text-xs bg-background/40 border-border/60 pr-10 focus-visible:ring-1 focus-visible:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors mix-blend-screen"
                      >
                        {showPassword ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                      </button>
                    </div>
                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                        className="text-[11px]"
                      />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>

            {serverError && (
              <ErrorText error={serverError} className="text-xs" />
            )}
          </form>

          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/40" />
            </div>
            <span className="relative bg-[#0E0E0E] px-2 text-[10px] font-mono uppercase text-muted-foreground tracking-wider">
              or
            </span>
          </div>

          <a
            href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
            className="inline-flex items-center justify-center w-full h-9 rounded-md border border-border/60 bg-background/40 hover:bg-zinc-900 text-xs font-medium text-foreground transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary mb-3"
          >
            <Image
              src="/google.svg"
              alt="Google"
              width={16}
              height={16}
              priority // Loads the icon instantly rather than waiting to lazy-load
              className="mr-2 select-none pointer-events-none w-4 h-4"
            />
            Continue with Google
          </a>

          <div className="space-y-3 pt-1">
            <Button
              type="submit"
              className="w-full h-9 text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm shadow-primary/10 transition-colors"
              disabled={isSubmitting}
              form="login-form"
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </Button>

            <FieldDescription className="text-center text-xs text-muted-foreground">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="text-primary font-medium hover:underline underline-offset-2"
              >
                Register
              </Link>
            </FieldDescription>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
