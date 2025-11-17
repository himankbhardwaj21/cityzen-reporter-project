
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HeartPulse } from "lucide-react";

export default function HealthPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HeartPulse className="h-5 w-5" />
          Health Services
        </CardTitle>
        <CardDescription>
          Public services related to health.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Health services information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
