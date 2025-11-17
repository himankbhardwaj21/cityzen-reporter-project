
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tractor } from "lucide-react";

export default function AgriculturePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tractor className="h-5 w-5" />
          Agriculture Services
        </CardTitle>
        <CardDescription>
          Public services related to agriculture.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Agriculture services information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
