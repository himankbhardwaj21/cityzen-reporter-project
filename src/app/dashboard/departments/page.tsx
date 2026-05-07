'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Building2, Loader2, ListChecks, CheckCircle2, Clock } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase, useDoc } from "@/firebase"
import { collection, query, where, doc } from "firebase/firestore"
import { Progress } from "@/components/ui/progress"

export default function DepartmentsPage() {
  const { firestore, user } = useFirebase();

  // Fetch admin profile to get location context
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userData } = useDoc(userDocRef);

  const issuesQuery = useMemoFirebase(() => {
    if (!firestore || !userData) return null;
    // REBUILT: Query root collection instead of collectionGroup
    let q = query(collection(firestore, 'issueReports'));
    if (userData.state) q = query(q, where('state', '==', userData.state));
    // Note: Filtering by city might be too restrictive for state-level admins, 
    // but keeping for consistency with previous logic.
    return q;
  }, [firestore, userData]);

  const { data: issues, isLoading } = useCollection(issuesQuery);

  if (isLoading) {
    return (
        <div className="flex h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  // Group issues by department
  const deptWorkload = issues?.reduce((acc: any, issue) => {
    const dept = issue.departmentId || 'Unassigned';
    if (!acc[dept]) acc[dept] = { total: 0, resolved: 0, pending: 0 };
    acc[dept].total += 1;
    if (issue.status === 'Resolved') acc[dept].resolved += 1;
    else acc[dept].pending += 1;
    return acc;
  }, {}) || {};

  const depts = Object.keys(deptWorkload).sort();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Departmental Monitoring
          </CardTitle>
          <CardDescription>
            Overview of AI-assigned complaint workload and resolution performance by department.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {depts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>No departmental data available for current location.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {depts.map(dept => {
                const stats = deptWorkload[dept];
                const resolutionRate = Math.round((stats.resolved / stats.total) * 100);
                
                return (
                  <Card key={dept} className="bg-muted/30">
                    <CardHeader className="p-4">
                      <CardTitle className="text-sm font-bold flex items-center justify-between">
                        {dept}
                        <CheckCircle2 className="h-4 w-4 text-primary opacity-50" />
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                            <div className="text-center p-2 bg-background rounded-md border">
                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Total</p>
                                <p className="text-lg font-bold">{stats.total}</p>
                            </div>
                            <div className="text-center p-2 bg-background rounded-md border">
                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Pending</p>
                                <p className="text-lg font-bold text-amber-600">{stats.pending}</p>
                            </div>
                            <div className="text-center p-2 bg-background rounded-md border">
                                <p className="text-[10px] text-muted-foreground uppercase font-bold">Solved</p>
                                <p className="text-lg font-bold text-green-600">{stats.resolved}</p>
                            </div>
                        </div>
                        
                        <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold uppercase">
                                <span>Resolution Rate</span>
                                <span>{resolutionRate}%</span>
                            </div>
                            <Progress value={resolutionRate} className="h-1.5" />
                        </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
