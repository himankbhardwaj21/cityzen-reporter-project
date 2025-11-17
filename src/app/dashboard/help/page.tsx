
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LifeBuoy } from "lucide-react";

export default function HelpPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LifeBuoy className="h-5 w-5" />
          Help & Support
        </CardTitle>
        <CardDescription>
          Find answers to your questions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Help and support information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
