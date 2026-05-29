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
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, ...registerData } = data;
      await api.post("/auth/register", registerData);
      router.push("/login");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log(error.response?.data);
        setServerError(error.response?.data?.message ?? "Something went wrong");
      } else {
        setServerError("Something went wrong ");
      }
    }
  };

  return (
    <div className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-[55%_45%] text-white">
      <LeftWelcomeScreen />
      <div className="flex flex-col justify-center items-center gap-10 px-16 py-12 border-l border-[#1A1A1A]">
        <h1 className="text-center text-3xl font-bold">Sign Up</h1>
        <div className="space-y-5 w-full mx-auto max-w-sm">
          <form
            id="register-form"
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
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="firstName"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="first-name">Firstname</FieldLabel>
                    <Input
                      {...field}
                      id="first-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="First Name"
                      className="h-10"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="lastName"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="Last Name">Lastname</FieldLabel>
                    <Input
                      {...field}
                      id="last-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="Last Name"
                      className="h-10"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="username"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="user-name">Username</FieldLabel>
                    <Input
                      {...field}
                      id="user-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="User name"
                      className="h-10"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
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
                        aria-invalid={fieldState.invalid}
                        placeholder="password"
                        type={showPassword ? "text" : "password"}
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
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="confirmPassword"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="confirmPassword">
                      Confirm Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="confirmPassword"
                        aria-invalid={fieldState.invalid}
                        placeholder="password"
                        type={showConfirmPassword ? "text" : "password"}
                        className="h-10"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>

                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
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
              form="register-form"
            >
              {isSubmitting ? "Registering new User" : "Register"}
            </Button>
            <FieldDescription>
              Already have an account ?{" "}
              <Link href={"/login"} className="text-[#8B1515]">
                Sign in
              </Link>
            </FieldDescription>
          </Field>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
