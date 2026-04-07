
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
import { Shield, Loader2, Filter, MapPin, Eye, Lock, AlertCircle, Clock } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase, useDoc } from "@/firebase"
import { collectionGroup, query, where, doc, updateDoc } from "firebase/firestore"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

export default function AdminDashboardPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();

  // Fetch user profile to get their assigned location and verify role
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const issuesQuery = useMemoFirebase(() => {
    // Only attempt the query if the user is verified as an admin
    if (!firestore || !userData || userData.role !== 'admin') return null;
    
    let q = query(collectionGroup(firestore, 'issueReports'));
    
    // Filter by the Admin's home location automatically
    if (userData.state) {
        q = query(q, where('state', '==', userData.state));
    }
    if (userData.city) {
        q = query(q, where('city', '==', userData.city));
    }
    
    return q;
  }, [firestore, userData]);

  const { data: issues, isLoading: isIssuesLoading, error: issuesError } = useCollection(issuesQuery);

  const handleStatusChange = async (userId: string, reportId: string, newStatus: string) => {
    if (!firestore) return;
    try {
        const reportDocRef = doc(firestore, 'users', userId, 'issueReports', reportId);
        await updateDoc(reportDocRef, {
            status: newStatus,
            updatedAt: new Date().toISOString()
        });
        toast({
            title: "Status Updated",
            description: `Issue status changed to ${newStatus}.`,
        });
    } catch (error) {
        console.error("Error updating status:", error);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "Could not update the issue status.",
        });
    }
  };

  if (isUserLoading) {
    return (
        <div className="flex h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  if (!userData || userData.role !== 'admin') {
    return (
        <Card className="border-destructive/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <Lock className="h-5 w-5" />
                    Access Denied
                </CardTitle>
                <CardDescription>
                    You do not have administrative privileges to view this page.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">
                    This area is reserved for government officials and platform administrators.
                </p>
            </CardContent>
        </Card>
    );
  }

  if (issuesError) {
      return (
        <Card className="border-destructive/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-5 w-5" />
                    Database Connection Error
                </CardTitle>
                <CardDescription>
                    We encountered an issue retrieving the reports.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    {issuesError.message}
                </p>
                <Button onClick={() => window.location.reload()} variant="outline" size="sm">
                    Retry Connection
                </Button>
            </CardContent>
        </Card>
      );
  }

  const sortedIssues = issues ? [...issues].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Civic Issue Management
                </CardTitle>
                <CardDescription>
                    Monitoring reports for <strong>{userData.city}, {userData.state}</strong>.
                </CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1">
                <MapPin className="h-3 w-3" />
                {userData.city}, {userData.state}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isIssuesLoading ? (
            <div className="flex justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : sortedIssues.length === 0 ? (
            <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
                <Filter className="mx-auto h-12 w-12 opacity-20 mb-4" />
                <p className="text-lg font-medium">No issues found</p>
                <p className="text-sm">There are currently no active reports in your jurisdiction.</p>
            </div>
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Reported</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Update</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {sortedIssues.map((issue) => (
                    <TableRow key={issue.id}>
                    <TableCell className="text-[10px] text-muted-foreground">
                        {new Date(issue.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium">{issue.category}</TableCell>
                    <TableCell>
                        <div className="text-sm">{issue.location}</div>
                        <div className="text-xs text-muted-foreground">{issue.city}, {issue.state}</div>
                    </TableCell>
                    <TableCell>
                        <Select
                            defaultValue={issue.status}
                            onValueChange={(v) => handleStatusChange(issue.userId, issue.id, v)}
                        >
                            <SelectTrigger className="w-[130px] h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="In-progress">In-progress</SelectItem>
                                <SelectItem value="Resolved">Resolved</SelectItem>
                            </SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="text-[10px] text-muted-foreground italic">
                        {issue.updatedAt ? new Date(issue.updatedAt).toLocaleString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                        <Badge
                        variant={
                            issue.priority === 'High' ? 'destructive' :
                            issue.priority === 'Medium' ? 'secondary' : 'outline'
                        }
                        className="text-[10px] py-0 h-5"
                        >
                        {issue.priority}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Eye className="h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>{issue.category} - {issue.id}</DialogTitle>
                                    <DialogDescription className="flex flex-col gap-1">
                                        <span>Reported on {new Date(issue.createdAt).toLocaleString()}</span>
                                        {issue.updatedAt && (
                                            <span className="text-xs text-primary font-medium italic flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                Status updated on {new Date(issue.updatedAt).toLocaleString()}
                                            </span>
                                        )}
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="text-sm font-semibold mb-1">Description</h4>
                                            <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                                                {issue.description}
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <h4 className="text-sm font-semibold mb-1">Status</h4>
                                                <Badge>{issue.status}</Badge>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold mb-1">Priority</h4>
                                                <Badge variant="outline">{issue.priority}</Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        {issue.imageUrl ? (
                                            <div className="rounded-lg overflow-hidden border">
                                                <img src={issue.imageUrl} alt="Issue" className="w-full h-auto object-cover aspect-video" />
                                            </div>
                                        ) : (
                                            <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center text-muted-foreground text-sm">
                                                No image provided
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
