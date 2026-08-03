import { zodResolver } from "@hookform/resolvers/zod";
import { Brain } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { useToastStore } from "../../store/toast-store";
import { useAuth } from "./auth-context";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginValues = z.infer<typeof schema>;

export function LoginPage() {
  const { signIn, isFirebaseConfigured, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useToastStore((state) => state.notify);
  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  if (user) return <Navigate replace to="/dashboard" />;

  async function onSubmit(values: LoginValues) {
    try {
      await signIn(values.email, values.password);
      navigate((location.state as { from?: Location })?.from?.pathname ?? "/dashboard");
    } catch (error) {
      notify({
        title: "Unable to sign in",
        description: error instanceof Error ? error.message : "Check your credentials.",
        tone: "error",
      });
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Brain className="h-5 w-5" aria-hidden />
          </div>
          <CardTitle>AI Flashcard Generator</CardTitle>
          <CardDescription>
            {isFirebaseConfigured ? "Sign in to continue." : "Firebase is not configured. Check your environment variables."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <Input id="email" type="email" {...form.register("email")} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <Input id="password" type="password" {...form.register("password")} />
            </div>
            <Button className="w-full" isLoading={form.formState.isSubmitting} type="submit">
              Sign in
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              New here?{' '}
              <Link className="font-medium text-primary hover:underline" to="/signup">
                Create an account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
