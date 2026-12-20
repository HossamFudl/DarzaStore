import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthActions } from "../api/hooks.js";
import { applyFieldErrors } from "../api/client.js";
import { Button, Container, Field, FormError } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { loginSchema, registerSchema } from "../lib/schemas.js";

const PERKS = [
  ["Order and pay on delivery", "Add your address once. You pay in cash when the parcel arrives."],
  ["Follow every order", "See each one go from placed to paid to shipped."],
  ["Keep your invoices", "Download a PDF invoice for any order, whenever you need it."],
];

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
    <Container className="grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
      <div className="w-full max-w-md">
        <h1 className="text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
          {isLogin ? "Welcome back." : "Create your account."}
        </h1>
        <p className="mt-4 text-[var(--muted)]">
          {isLogin ? "Log in to order and follow your orders." : "It takes a minute. You can then order and download your invoices."}
        </p>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-10 space-y-5">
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
          <Button type="submit" loading={mutation.isPending} className="w-full py-3.5 text-base">{isLogin ? "Log in" : "Create account"}</Button>
        </form>
        <p className="mt-6 text-sm">
          {isLogin ? "New to Darza? " : "Already have an account? "}
          <Link to={isLogin ? "/register" : "/login"} state={location.state} className="font-semibold underline underline-offset-4">
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </div>

      <aside className="h-fit rounded-xl bg-[var(--soft)] p-8 sm:p-10" aria-labelledby="account-why">
        <h2 id="account-why" className="text-2xl">With an account you can</h2>
        <ul className="mt-6 space-y-5">
          {PERKS.map(([title, text]) => (
            <li key={title}>
              <p className="font-display font-bold">{title}</p>
              <p className="mt-1 text-sm">{text}</p>
            </li>
          ))}
        </ul>
      </aside>
    </Container>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
