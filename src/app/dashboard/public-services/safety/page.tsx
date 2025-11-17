
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Siren } from "lucide-react";

export default function SafetyPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Siren className="h-5 w-5" />
          Safety & Law Services
        </CardTitle>
        <CardDescription>
          Public services related to safety and law.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Safety & law services information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
