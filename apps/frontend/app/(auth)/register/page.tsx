"use client";

import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import { RegisterFormData, registerSchema } from "@/lib/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { EyeOff, Eye } from "lucide-react";
import axios from "axios";
import { LeftWelcomeScreen } from "@/components/shared/left-welcome-screen";
import Link from "next/link";
import { ErrorText } from "@/components/ui/error-text";
import Image from "next/image";

const RegisterPage = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      username: "",
    },
    mode: "onChange",
  });
  const router = useRouter();

  const {
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = form;

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirmPassword, ...registerData } = data;
      await api.post("/auth/register", registerData);
      router.push("/login");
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

      <div className="flex flex-col justify-center items-center px-8 sm:px-16 py-8 border-l border-border/40 bg-background/50 backdrop-blur-xs">
        <div className="w-full max-w-xs mx-auto space-y-5">
          <div className="space-y-1 text-left">
            <h1 className="text-xl font-bold tracking-tight">Sign Up</h1>
            <p className="text-xs text-muted-foreground">
              Create your credentials to access your financial tools.
            </p>
          </div>

          <form
            id="register-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3"
          >
            <FieldGroup className="space-y-2.5">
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

              <div className="grid grid-cols-2 gap-2">
                <Controller
                  name="firstName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="space-y-1"
                    >
                      <FieldLabel
                        htmlFor="first-name"
                        className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                      >
                        First Name
                      </FieldLabel>
                      <Input
                        {...field}
                        id="first-name"
                        aria-invalid={fieldState.invalid}
                        placeholder="First name"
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
                  name="lastName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="space-y-1"
                    >
                      <FieldLabel
                        htmlFor="last-name"
                        className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                      >
                        Last Name
                      </FieldLabel>
                      <Input
                        {...field}
                        id="last-name"
                        aria-invalid={fieldState.invalid}
                        placeholder="Last name"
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
              </div>

              <Controller
                name="username"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="space-y-1"
                  >
                    <FieldLabel
                      htmlFor="user-name"
                      className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                    >
                      Username
                    </FieldLabel>
                    <Input
                      {...field}
                      id="user-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="username"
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
                    <FieldLabel
                      htmlFor="password"
                      className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                    >
                      Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="password"
                        placeholder="••••••••"
                        type={showPassword ? "text" : "password"}
                        aria-invalid={fieldState.invalid}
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

              <Controller
                name="confirmPassword"
                control={control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="space-y-1"
                  >
                    <FieldLabel
                      htmlFor="confirmPassword"
                      className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase font-mono"
                    >
                      Confirm Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="confirmPassword"
                        placeholder="••••••••"
                        type={showConfirmPassword ? "text" : "password"}
                        aria-invalid={fieldState.invalid}
                        className="h-9 text-xs bg-background/40 border-border/60 pr-10 focus-visible:ring-1 focus-visible:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors mix-blend-screen"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                      </button>
                    </div>
                    {fieldState.error && (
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
              priority
              className="mr-2 select-none pointer-events-none w-4 h-4"
            />
            Continue with Google
          </a>

          <div className="space-y-3 pt-1">
            <Button
              type="submit"
              className="w-full h-9 text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm shadow-primary/10 transition-colors"
              disabled={isSubmitting}
              form="register-form"
            >
              {isSubmitting ? "Registering..." : "Register"}
            </Button>

            <FieldDescription className="text-center text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-primary font-medium hover:underline underline-offset-2"
              >
                Sign In
              </Link>
            </FieldDescription>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
