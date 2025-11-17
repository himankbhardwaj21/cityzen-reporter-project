
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bus } from "lucide-react";

export default function TransportPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bus className="h-5 w-5" />
          Transport Services
        </CardTitle>
        <CardDescription>
          Public services related to transport.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Transport services information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
