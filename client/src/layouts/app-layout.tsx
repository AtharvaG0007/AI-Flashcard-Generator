import { Menu, Moon, Search, Sun } from "lucide-react";
import { type FormEvent, useCallback, useRef } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "../components/ui/dropdown";
import { Input } from "../components/ui/input";
import { Navbar } from "../components/ui/navbar";
import { Sidebar } from "../components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip";
import { navigationItems } from "../constants/navigation";
import { useAuth } from "../features/auth/auth-context";
import { useKeyboardShortcut } from "../hooks/use-keyboard-shortcut";
import { useThemeStore } from "../store/theme-store";
import { cn } from "../utils/cn";

function NavigationLinks({ onSelect }: { onSelect?: () => void }) {
  return (
    <nav className="grid gap-1">
      {navigationItems.map((item) => (
        <NavLink
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
              isActive && "bg-secondary text-foreground",
            )
          }
          key={item.href}
          onClick={onSelect}
          to={item.href}
        >
          <item.icon className="h-4 w-4" aria-hidden />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout() {
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);
  const { signOutUser, user } = useAuth();
  const { setTheme, theme } = useThemeStore();
  const focusSearch = useCallback(() => searchRef.current?.focus(), []);
  useKeyboardShortcut("/", focusSearch, false);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = searchRef.current?.value.trim() ?? "";
    navigate(query ? `/flashcards?search=${encodeURIComponent(query)}` : "/flashcards");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <Sidebar>
          <div className="mb-6 flex items-center gap-2 px-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              AI
            </div>
            <div>
              <p className="text-sm font-semibold">Flashcards</p>
              <p className="text-xs text-muted-foreground">Study workspace</p>
            </div>
          </div>
          <NavigationLinks />
        </Sidebar>
        <div className="min-w-0 flex-1">
          <Navbar>
            <div className="flex items-center gap-2 lg:hidden">
              <Dropdown>
                <DropdownTrigger asChild>
                  <Button aria-label="Open navigation" size="icon" variant="ghost">
                    <Menu className="h-5 w-5" aria-hidden />
                  </Button>
                </DropdownTrigger>
                <DropdownContent align="start" className="w-56">
                  <NavigationLinks />
                </DropdownContent>
              </Dropdown>
              <span className="text-sm font-semibold">Flashcards</span>
            </div>
            <form className="relative hidden w-full max-w-md md:block" onSubmit={handleSearchSubmit}>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchRef}
                aria-label="Search workspace"
                className="pl-9"
                placeholder="Search decks, tags, topics"
              />
            </form>
            <div className="ml-auto flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    aria-label="Toggle theme"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    size="icon"
                    variant="ghost"
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" aria-hidden />
                    ) : (
                      <Moon className="h-4 w-4" aria-hidden />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Toggle theme</TooltipContent>
              </Tooltip>
              <Dropdown>
                <DropdownTrigger asChild>
                  <Button className="h-10 gap-2 px-2" variant="ghost">
                    <Avatar>
                      <AvatarImage src={user?.avatarUrl} />
                      <AvatarFallback>{user?.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="hidden text-sm md:inline">{user?.displayName}</span>
                  </Button>
                </DropdownTrigger>
                <DropdownContent>
                  <DropdownItem onSelect={() => void signOutUser()}>Sign out</DropdownItem>
                </DropdownContent>
              </Dropdown>
            </div>
          </Navbar>
          <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
