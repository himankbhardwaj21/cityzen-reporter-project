
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User } from "lucide-react";

export default function ProfilePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          My Profile
        </CardTitle>
        <CardDescription>
          View and edit your profile information.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">User profile details will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
