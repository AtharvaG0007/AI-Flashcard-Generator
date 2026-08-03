import { Mail, UserRound } from "lucide-react";
import { PageHeader } from "../../components/shared/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Badge } from "../../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { useAuth } from "../auth/auth-context";

function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader description="Manage identity and workspace details." title="Profile" />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback>{user?.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{user?.displayName}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span className="flex items-center gap-2">
                <UserRound className="h-4 w-4" aria-hidden />
                Display name
              </span>
              <Input defaultValue={user?.displayName} />
            </label>
            <label className="space-y-2 text-sm font-medium">
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4" aria-hidden />
                Email
              </span>
              <Input defaultValue={user?.email} type="email" />
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ProfilePage;
