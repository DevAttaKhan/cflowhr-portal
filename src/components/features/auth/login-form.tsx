import { zodResolver } from "@hookform/resolvers/zod"
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch } from "react-redux"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useSuperAdminLoginMutation } from "@/store/apis/auth.api"

import { loginFormSchema, type LoginFormData } from "./login-form.schema"
import { setUser } from "@/store/slices/auth.slice"
import { extractErrorMessage } from "@/lib/error"

type LoginFormProps = {
  className?: string
}

const inputPaddingClass =
  "h-auto min-h-10 bg-background py-2.5 md:min-h-11 md:py-3"

export const LoginForm = ({ className }: LoginFormProps) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [superAdminLogin, { isLoading }] = useSuperAdminLoginMutation()

  const handleTogglePasswordVisibility = () => {
    setShowPassword((visible) => !visible)
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = handleSubmit(async (data) => {
    try {
      const result = await superAdminLogin(data).unwrap()
      dispatch(
        setUser({
          id: result.id,
          email: result.email,
          tenantId: result.tenantId,
          tenantName: result.tenantName,
          type: result.type,
          role: result.role,
        })
      )
      toast.success("Signed in successfully")
      navigate("/", { replace: true })
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  })

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={onSubmit}
      noValidate
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Sign in</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Super admin access — use your platform credentials.
          </p>
        </div>
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="login-email">Email</FieldLabel>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className={inputPaddingClass}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <FieldError id="login-email-error">
              {errors.email.message}
            </FieldError>
          ) : null}
        </Field>
        <Field data-invalid={Boolean(errors.password)}>
          <div className="flex w-full items-center justify-between gap-2">
            <FieldLabel htmlFor="login-password">Password</FieldLabel>
            <Link
              to="/forgot-password"
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className={cn(inputPaddingClass, "pr-10")}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
              {...register("password")}
            />
            <button
              type="button"
              className="absolute top-1/2 right-1 size-8 -translate-y-1/2 animate-none text-muted-foreground hover:text-foreground"
              onClick={handleTogglePasswordVisibility}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOffIcon className="size-4" aria-hidden />
              ) : (
                <EyeIcon className="size-4" aria-hidden />
              )}
            </button>
          </div>
          {errors.password ? (
            <FieldError id="login-password-error">
              {errors.password.message}
            </FieldError>
          ) : null}
        </Field>
        <Field>
          <Button
            type="submit"
            className="w-full gap-2 py-5 md:py-6"
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2Icon
                  className="size-4 shrink-0 animate-spin"
                  aria-hidden
                />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
