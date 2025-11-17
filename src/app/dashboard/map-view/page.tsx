import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Map } from "lucide-react";

export default function MapViewPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Map className="h-5 w-5" />
          Issues Map View
        </CardTitle>
        <CardDescription>
          A geographic visualization of all reported issues.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Interactive map will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
