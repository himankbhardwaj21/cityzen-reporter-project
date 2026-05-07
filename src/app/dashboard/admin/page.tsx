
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
  Filter, 
  MapPin, 
  Eye, 
  Lock, 
  AlertCircle, 
  Clock, 
  Building2, 
  CheckCircle2, 
  AlertTriangle, 
  Activity,
  BarChart3,
  TimerOff
} from "lucide-react"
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

  // Fetch user profile to verify role
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const issuesQuery = useMemoFirebase(() => {
    // Only run query if we are sure the user is an admin
    if (!firestore || !userData || userData.role !== 'admin') return null;
    
    let q = query(collectionGroup(firestore, 'issueReports'));
    
    // Admins usually see reports from their jurisdiction
    if (userData.state) q = query(q, where('state', '==', userData.state));
    if (userData.city) q = query(q, where('city', '==', userData.city));
    
    return q;
  }, [firestore, userData]);

  const { data: issues, isLoading: isIssuesLoading } = useCollection(issuesQuery);

  const handleUpdate = (userId: string, reportId: string, updates: any) => {
    if (!firestore) return;
    const reportDocRef = doc(firestore, 'users', userId, 'issueReports', reportId);
    const now = new Date().toISOString();
    const updateData = {
        ...updates,
        updatedAt: now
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
                        You do not have administrative privileges to view this page. If you were recently deleted, please sign out and sign up again as an admin.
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

  const mostActiveDept = chartData.length > 0 ? chartData[0].name : 'N/A';
  const uniqueDepts = Array.from(new Set(allIssues.map(i => i.departmentId))).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Reports</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-600">Active (Pending)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-blue-600">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-green-600">Solved</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-destructive">Delayed (>3 Days)</CardTitle>
            <TimerOff className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.aging}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Departmental Workload
            </CardTitle>
            <CardDescription>Number of complaints assigned to each municipal department.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {chartData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.1} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 10 }} 
                      interval={0} 
                      angle={-45} 
                      textAnchor="end"
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                    <Bar dataKey="issues" fill="var(--color-issues)" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.6)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                No data available for visualization.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Summary Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Most Active Department</p>
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <p className="text-lg font-bold text-primary">{mostActiveDept}</p>
                <p className="text-xs text-muted-foreground">{deptStats[mostActiveDept] || 0} total complaints</p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Resolution Rate</p>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold">
                  {stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%
                </span>
                <span className="text-xs text-muted-foreground mb-1">Solved to date</span>
              </div>
            </div>
            {stats.aging > 0 && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg animate-pulse">
                <p className="text-xs font-bold text-destructive flex items-center gap-1 uppercase">
                  <AlertCircle className="h-3 w-3" /> Urgent Attention Needed
                </p>
                <p className="text-sm text-destructive/80 mt-1">
                  {stats.aging} complaints are overdue for resolution.
                </p>
              </div>
            )}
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
                    Managing reports for <strong>{getCityLabel(userData.state, userData.city)}, {getStateLabel(userData.state)}</strong>.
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
                <p className="text-sm">Try adjusting your department filter or reporting area.</p>
            </div>
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Reported</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {filteredIssues.map((issue) => {
                    const aging = isAging(issue.createdAt, issue.status);
                    return (
                    <TableRow key={issue.id} className={cn(aging && "bg-destructive/5 hover:bg-destructive/10")}>
                    <TableCell>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">
                                {new Date(issue.createdAt).toLocaleDateString()}
                            </span>
                            {aging && (
                                <Badge variant="destructive" className="h-4 px-1 text-[8px] w-fit mt-1 gap-1">
                                    <TimerOff className="h-2 w-2" /> DELAYED
                                </Badge>
                            )}
                        </div>
                    </TableCell>
                    <TableCell className="font-medium text-xs capitalize">{issue.category}</TableCell>
                    <TableCell>
                        <Badge variant="outline" className="text-[10px] font-normal border-primary/20 bg-primary/5">
                            {issue.departmentId}
                        </Badge>
                    </TableCell>
                    <TableCell>
                        <Select
                            defaultValue={issue.status}
                            onValueChange={(v) => handleUpdate(issue.userId, issue.id, { status: v })}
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
                            onValueChange={(v) => handleUpdate(issue.userId, issue.id, { priority: v })}
                        >
                            <SelectTrigger className={cn(
                                "w-[100px] h-8 text-xs font-bold",
                                issue.priority === 'High' ? 'text-destructive' :
                                issue.priority === 'Medium' ? 'text-blue-600' : 'text-muted-foreground'
                            )}>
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
                                    <DialogTitle className="capitalize">{issue.category} - {issue.id.slice(0, 8)}</DialogTitle>
                                    <DialogDescription className="flex flex-col gap-1">
                                        <span>Reported on {new Date(issue.createdAt).toLocaleString()}</span>
                                        <div className="flex flex-col gap-0.5 mt-1">
                                          {issue.updatedAt && (
                                              <span className="text-xs text-primary font-medium flex items-center gap-1">
                                                  <CheckCircle2 className="h-3 w-3" />
                                                  Last activity: {new Date(issue.updatedAt).toLocaleString()}
                                              </span>
                                          )}
                                          <span className="text-[10px] text-muted-foreground italic">
                                              Assigned to: {issue.departmentId}
                                          </span>
                                        </div>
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
                                                <h4 className="text-sm font-semibold mb-1">Location</h4>
                                                <p className="text-xs text-muted-foreground">{issue.location}</p>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold mb-1">Jurisdiction</h4>
                                                <p className="text-xs text-muted-foreground">{getCityLabel(issue.state, issue.city)}, {getStateLabel(issue.state)}</p>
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
                )})}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
