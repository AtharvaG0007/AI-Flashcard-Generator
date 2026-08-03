import {
  BarChart3,
  BookOpen,
  Brain,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Settings,
  User,
  WandSparkles,
} from "lucide-react";

export const navigationItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/generate", icon: WandSparkles, label: "Generate" },
  { href: "/flashcards", icon: CreditCard, label: "Flashcards" },
  { href: "/study", icon: BookOpen, label: "Study" },
  { href: "/tutor", icon: MessageSquare, label: "AI tutor" },
  { href: "/quiz", icon: Brain, label: "Quiz" },
  { href: "/progress", icon: BarChart3, label: "Progress" },
  { href: "/profile", icon: User, label: "Profile" },
  { href: "/settings", icon: Settings, label: "Settings" },
] as const;
