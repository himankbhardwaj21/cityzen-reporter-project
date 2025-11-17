
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Briefcase } from "lucide-react";

export default function JobsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Jobs & Skills Services
        </CardTitle>
        <CardDescription>
          Public services related to jobs and skills.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[60vh] w-full bg-muted rounded-md flex items-center justify-center">
          <p className="text-muted-foreground">Jobs & skills services information will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
