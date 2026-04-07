
'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { FileText, Loader2, Clock } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collection } from "firebase/firestore"

export default function MyReportsPage() {
  const { firestore, user } = useFirebase();

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'issueReports');
  }, [firestore, user]);

  const { data: reports, isLoading } = useCollection(reportsQuery);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          My Reported Issues
        </CardTitle>
        <CardDescription>
          A complete history of all civic issues you have submitted and their current resolution status.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : !reports || reports.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">
                You haven't reported any issues yet.
            </div>
        ) : (
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Date Reported</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Status Updated On</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((report) => (
                <TableRow key={report.id}>
                    <TableCell className="text-xs">
                        {new Date(report.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium">{report.category}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{report.location}</TableCell>
                    <TableCell>
                    <Badge
                        variant={
                        report.status === 'Resolved' ? 'default' :
                        report.status === 'In-progress' ? 'secondary' : 'outline'
                        }
                        className={
                        report.status === 'Resolved' ? 'bg-green-500/20 text-green-700 border-transparent' :
                        report.status === 'In-progress' ? 'bg-amber-500/20 text-amber-700 border-transparent' : ''
                        }
                    >
                        {report.status}
                    </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground italic flex items-center gap-1 h-full py-4">
                        <Clock className="h-3 w-3" />
                        {report.updatedAt ? new Date(report.updatedAt).toLocaleString() : 'N/A'}
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        )}
      </CardContent>
    </Card>
  );
}
