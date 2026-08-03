import { zodResolver } from "@hookform/resolvers/zod";
import { Brain } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { useToastStore } from "../../store/toast-store";
import { useAuth } from "./auth-context";

const schema = z.object({
  displayName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

type SignupValues = z.infer<typeof schema>;

export function SignupPage() {
  const { signUp, isFirebaseConfigured, user } = useAuth();
  const navigate = useNavigate();
  const notify = useToastStore((state) => state.notify);
  const form = useForm<SignupValues>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: "", email: "", password: "" },
  });

  if (user) return <Navigate replace to="/dashboard" />;

  async function onSubmit(values: SignupValues) {
    try {
      await signUp(values.email, values.password, values.displayName);
      navigate("/dashboard");
    } catch (error) {
      notify({
        title: "Sign up failed",
        description: error instanceof Error ? error.message : "Unable to create account.",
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
          <CardTitle>Create an account</CardTitle>
          <CardDescription>
            {isFirebaseConfigured
              ? "Sign up with email and password to save your decks." 
              : "Firebase is not configured. Set your environment variables."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="displayName">
                Name
              </label>
              <Input id="displayName" {...form.register("displayName")} />
            </div>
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
              Create account
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link className="font-medium text-primary hover:underline" to="/login">
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
