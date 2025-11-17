
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export default function CybersecurityPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5" />
          Cybersecurity Services
        </CardTitle>
        <CardDescription>
          Public services related to cybersecurity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Cybersecurity services information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
