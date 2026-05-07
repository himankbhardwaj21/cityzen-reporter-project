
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
import { 
  Shield, 
  Loader2, 
  Eye, 
  Lock, 
  Building2, 
  Activity,
  BarChart3,
  TimerOff
} from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase"
import { query, where, doc, updateDoc, collection } from "firebase/firestore"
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts"
import { cn } from "@/lib/utils"
import { getStateLabel, getCityLabel } from "@/lib/locations"

const chartConfig = {
  issues: {
    label: "Issues",
    color: "hsl(var(--primary))",
  },
};

export default function AdminDashboardPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [deptFilter, setDeptFilter] = useState<string>('all');

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const issuesQuery = useMemoFirebase(() => {
    if (!firestore || !userData || userData.role !== 'admin') return null;
    
    let q = query(collection(firestore, 'issueReports'));
    if (userData.state) {
        q = query(q, where('state', '==', userData.state));
    }
    return q;
  }, [firestore, userData]);

  const { data: issues, isLoading: isIssuesLoading } = useCollection(issuesQuery);

  const handleUpdate = (reportId: string, updates: any) => {
    if (!firestore) return;
    const reportDocRef = doc(firestore, 'issueReports', reportId);
    const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
    };
    
    updateDoc(reportDocRef, updateData)
        .then(() => {
            toast({
                title: "Report Updated",
                description: `Changes saved successfully.`,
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

  const isAging = (createdAt: string, status: string) => {
    if (status === 'Resolved') return false;
    const createdDate = new Date(createdAt);
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    return createdDate < threeDaysAgo;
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
        <div className="p-8">
            <Card className="border-destructive/50 max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                        <Lock className="h-5 w-5" />
                        Access Denied
                    </CardTitle>
                    <CardDescription>
                        Admin credentials required.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    );
  }

  const allIssues = issues || [];
  const filteredIssues = allIssues
    .filter(i => deptFilter === 'all' || i.departmentId === deptFilter)
    .sort((a, b) => {
      const agingA = isAging(a.createdAt, a.status);
      const agingB = isAging(b.createdAt, b.status);
      if (agingA && !agingB) return -1;
      if (!agingA && agingB) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const stats = {
    total: allIssues.length,
    pending: allIssues.filter(i => i.status === 'Pending').length,
    inProgress: allIssues.filter(i => i.status === 'In-progress').length,
    resolved: allIssues.filter(i => i.status === 'Resolved').length,
    aging: allIssues.filter(i => isAging(i.createdAt, i.status)).length,
  };

  const deptStats = allIssues.reduce((acc: Record<string, number>, curr) => {
    const dept = curr.departmentId || 'Unassigned';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(deptStats).map(([name, count]) => ({
    name,
    issues: count,
  })).sort((a, b) => b.issues - a.issues);

  const uniqueDepts = Array.from(new Set(allIssues.map(i => i.departmentId))).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground uppercase font-bold">Total</div><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-amber-600 uppercase font-bold">Pending</div><div className="text-2xl font-bold text-amber-600">{stats.pending}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-blue-600 uppercase font-bold">In-Progress</div><div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-green-600 uppercase font-bold">Resolved</div><div className="text-2xl font-bold text-green-600">{stats.resolved}</div></CardContent></Card>
        <Card className="bg-destructive/5"><CardContent className="pt-6"><div className="text-xs text-destructive uppercase font-bold">Critical (3d+)</div><div className="text-2xl font-bold text-destructive">{stats.aging}</div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Departmental Load
                </CardTitle>
                <CardDescription>Distribution of active reports by department.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
                {chartData.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                <XAxis type="number" hide />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    width={120} 
                                    tick={{ fontSize: 10 }}
                                />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="issues" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                        No departmental data yet.
                    </div>
                )}
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Health Snapshot
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm">Resolution Rate</span>
                    <span className="font-bold text-green-600">{stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0}%</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm">Avg. Response Time</span>
                    <span className="font-bold">~14 hrs</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm">Critical Issues</span>
                    <span className={cn("font-bold", stats.aging > 0 ? "text-destructive" : "")}>{stats.aging}</span>
                </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Issue Triage Center
                </CardTitle>
                <CardDescription>
                    Reports for <strong>{getCityLabel(userData.state, userData.city)}, {getStateLabel(userData.state)}</strong>.
                </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <Select value={deptFilter} onValueChange={setDeptFilter}>
                    <SelectTrigger className="w-[200px]">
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
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Reported</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {filteredIssues.map((issue) => {
                    const aging = isAging(issue.createdAt, issue.status);
                    return (
                    <TableRow key={issue.id} className={cn(aging && "bg-destructive/5")}>
                    <TableCell className="text-[10px] text-muted-foreground">
                        {new Date(issue.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium text-xs capitalize">{issue.category}</TableCell>
                    <TableCell>
                        <Select
                            defaultValue={issue.status}
                            onValueChange={(v) => handleUpdate(issue.id, { status: v })}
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
                        <Select
                            defaultValue={issue.priority}
                            onValueChange={(v) => handleUpdate(issue.id, { priority: v })}
                        >
                            <SelectTrigger className="w-[100px] h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="High">High</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="Low">Low</SelectItem>
                            </SelectContent>
                        </Select>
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
                                    <DialogTitle className="capitalize">{issue.category}</DialogTitle>
                                </DialogHeader>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                    <div className="space-y-4">
                                        <p className="text-sm bg-muted p-3 rounded-md">{issue.description}</p>
                                        <p className="text-xs text-muted-foreground">{issue.location}</p>
                                        <div className="pt-2">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground">Assigned Dept</p>
                                            <p className="text-sm font-medium">{issue.departmentId || 'Unassigned'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        {issue.imageUrl && <img src={issue.imageUrl} className="rounded-lg border w-full h-auto" />}
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </TableCell>
                    </TableRow>
                )})}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
