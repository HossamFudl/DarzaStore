import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthActions } from "../api/hooks.js";
import { applyFieldErrors } from "../api/client.js";
import { Button, Container, Field, FormError } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { loginSchema, registerSchema } from "../lib/schemas.js";

function AuthForm({ mode }) {
  const isLogin = mode === "login";
  const { login, register: registerUser } = useAuthActions();
  const mutation = isLogin ? login : registerUser;
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";
  const [formError, setFormError] = useState("");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(isLogin ? loginSchema : registerSchema) });

  if (user && !mutation.isPending && !mutation.isSuccess) return <Navigate to={from} replace />;

  const onSubmit = (values) => {
    setFormError("");
    mutation.mutate(values, {
      onSuccess: () => navigate(from, { replace: true }),
      onError: (e) => {
        if (applyFieldErrors(e, setError, ["name", "email", "password"])) return;
        setFormError(e.message);
      },
    });
  };

  return (
    <Container className="max-w-md py-16">
      <h1 className="text-3xl">{isLogin ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-[var(--muted)]">
        {isLogin ? "Log in to order and follow your orders." : "It takes a minute. You can then order and download your invoices."}
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        {!isLogin && <Field label="Name" autoComplete="name" error={errors.name?.message} {...register("name")} />}
        <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <Field
          label="Password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          hint={isLogin ? undefined : "At least 8 characters."}
          error={errors.password?.message}
          {...register("password")}
        />
        <FormError>{formError}</FormError>
        <Button type="submit" loading={mutation.isPending} className="w-full">{isLogin ? "Log in" : "Create account"}</Button>
      </form>
      <p className="mt-6 text-sm">
        {isLogin ? "New to Darza? " : "Already have an account? "}
        <Link to={isLogin ? "/register" : "/login"} state={location.state} className="font-semibold underline">
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </Container>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
