'use client';
import { useState } from 'react';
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
import { Shield, Loader2, Filter, MapPin, Eye, Lock, AlertCircle, Clock, Building2 } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase"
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
  const [deptFilter, setDeptFilter] = useState<string>('all');

  // Fetch user profile to verify role
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const issuesQuery = useMemoFirebase(() => {
    if (!firestore || !userData || userData.role !== 'admin') return null;
    
    let q = query(collectionGroup(firestore, 'issueReports'));
    
    // Filter by location
    if (userData.state) q = query(q, where('state', '==', userData.state));
    if (userData.city) q = query(q, where('city', '==', userData.city));
    
    return q;
  }, [firestore, userData]);

  const { data: issues, isLoading: isIssuesLoading, error: issuesError } = useCollection(issuesQuery);

  const handleStatusChange = (userId: string, reportId: string, newStatus: string) => {
    if (!firestore) return;
    const reportDocRef = doc(firestore, 'users', userId, 'issueReports', reportId);
    const updateData = {
        status: newStatus,
        updatedAt: new Date().toISOString()
    };
    
    updateDoc(reportDocRef, updateData)
        .then(() => {
            toast({
                title: "Status Updated",
                description: `Issue status changed to ${newStatus}.`,
            });
        })
        .catch(async (error) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: reportDocRef.path,
                operation: 'update',
                requestResourceData: updateData
            }));
        });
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
        </Card>
    );
  }

  const filteredIssues = issues 
    ? [...issues]
        .filter(i => deptFilter === 'all' || i.departmentId === deptFilter)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [];

  const uniqueDepts = issues ? Array.from(new Set(issues.map(i => i.departmentId))).filter(Boolean) : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Civic Issue Triage
                </CardTitle>
                <CardDescription>
                    Managing AI-assigned reports for <strong>{userData.city}, {userData.state}</strong>.
                </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <Select value={deptFilter} onValueChange={setDeptFilter}>
                    <SelectTrigger className="w-[200px] h-9">
                        <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        {uniqueDepts.map(dept => (
                            <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isIssuesLoading ? (
            <div className="flex justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
                <Filter className="mx-auto h-12 w-12 opacity-20 mb-4" />
                <p className="text-lg font-medium">No reports found</p>
                <p className="text-sm">No active reports for the selected filters.</p>
            </div>
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Reported</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Department (AI)</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {filteredIssues.map((issue) => (
                    <TableRow key={issue.id}>
                    <TableCell className="text-[10px] text-muted-foreground">
                        {new Date(issue.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium text-xs">{issue.category}</TableCell>
                    <TableCell>
                        <Badge variant="outline" className="text-[10px] font-normal border-primary/20 bg-primary/5">
                            {issue.departmentId}
                        </Badge>
                    </TableCell>
                    <TableCell>
                        <Select
                            defaultValue={issue.status}
                            onValueChange={(v) => handleStatusChange(issue.userId, issue.id, v)}
                        >
                            <SelectTrigger className="w-[120px] h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="In-progress">In-progress</SelectItem>
                                <SelectItem value="Resolved">Resolved</SelectItem>
                            </SelectContent>
                        </Select>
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
                                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                Last updated: {new Date(issue.updatedAt).toLocaleString()}
                                            </span>
                                        )}
                                        <span className="text-xs text-primary font-medium italic flex items-center gap-1">
                                            Assigned to: {issue.departmentId}
                                        </span>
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
