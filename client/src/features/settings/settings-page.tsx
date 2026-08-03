import { Bell, Keyboard, Moon, ShieldCheck } from "lucide-react";
import { PageHeader } from "../../components/shared/page-header";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { useThemeStore } from "../../store/theme-store";

const settings = [
  {
    icon: Bell,
    title: "Review reminders",
    description: "Daily nudges for due cards and missed sessions.",
  },
  {
    icon: ShieldCheck,
    title: "Private generation",
    description: "Source uploads are processed through your configured backend.",
  },
  {
    icon: Keyboard,
    title: "Keyboard shortcuts",
    description: "Use / for search, arrows for study navigation, and space to flip.",
  },
];

function SettingsPage() {
  const { setTheme, theme } = useThemeStore();

  return (
    <div className="space-y-6">
      <PageHeader description="Tune workspace behavior and preferences." title="Settings" />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Moon className="h-4 w-4" aria-hidden />
            Appearance
          </CardTitle>
          <CardDescription>Choose the color mode used across the app.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(["light", "dark", "system"] as const).map((option) => (
            <Button
              key={option}
              onClick={() => setTheme(option)}
              variant={theme === option ? "default" : "outline"}
            >
              {option}
            </Button>
          ))}
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        {settings.map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <item.icon className="h-5 w-5 text-muted-foreground" aria-hidden />
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default SettingsPage;
