'use client';
import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ListChecks, Award, Hourglass, BarChart3, Loader2 } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, ResponsiveContainer } from "recharts";
import { useCollection, useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { format, subMonths } from "date-fns";

const chartConfig = {
    issues: {
        label: "Issues",
        color: "hsl(var(--primary))",
    },
};

export default function DashboardPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'issueReports');
  }, [firestore, user]);

  const { data: userData, isLoading: userLoading } = useDoc(userDocRef);
  const { data: reports, isLoading: reportsLoading } = useCollection(reportsQuery);

  const stats = {
    total: reports?.length || 0,
    resolved: reports?.filter(r => r.status === 'Resolved').length || 0,
    points: userData?.rewardPoints || 0
  };

  // Generate dynamic chart data based on the last 6 months of reports
  const chartData = useMemo(() => {
    if (!reports) return [];
    
    // Create an array for the last 6 months
    const months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      return {
        month: format(date, 'MMM'),
        monthKey: format(date, 'yyyy-MM'),
        issues: 0
      };
    });

    // Populate issue counts
    reports.forEach(report => {
      if (report.createdAt) {
        const reportDate = new Date(report.createdAt);
        const reportMonthKey = format(reportDate, 'yyyy-MM');
        const monthEntry = months.find(m => m.monthKey === reportMonthKey);
        if (monthEntry) {
          monthEntry.issues += 1;
        }
      }
    });

    return months;
  }, [reports]);

  return (
    <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Issues Reported</CardTitle>
                    <ListChecks className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{reportsLoading ? '...' : stats.total}</div>
                    <p className="text-xs text-muted-foreground">Lifetime submissions</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Issues Resolved</CardTitle>
                    <Hourglass className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{reportsLoading ? '...' : stats.resolved}</div>
                    <p className="text-xs text-muted-foreground">
                        {stats.total > 0 ? `${Math.round((stats.resolved / stats.total) * 100)}% resolution rate` : 'No reports yet'}
                    </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reward Points</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{userLoading ? '...' : stats.points}</div>
                    <p className="text-xs text-muted-foreground">₹{Math.floor(stats.points / 10)} redeemable value</p>
                </CardContent>
            </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="lg:col-span-4">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Reporting Trends
                    </CardTitle>
                    <CardDescription>Monthly activity summary.</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                        <ResponsiveContainer>
                        <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                            />
                            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                            <Bar dataKey="issues" fill="var(--color-issues)" radius={8} />
                        </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
            <Card className="lg:col-span-3">
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Your latest submissions.</CardDescription>
                </CardHeader>
                <CardContent>
                    {reportsLoading ? (
                        <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
                    ) : !reports || reports.length === 0 ? (
                        <div className="text-sm text-muted-foreground text-center py-8">No recent reports found.</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5).map(report => (
                                    <TableRow key={report.id}>
                                        <TableCell>
                                            <div className="font-medium capitalize">{report.category}</div>
                                            <div className="text-xs text-muted-foreground">{new Date(report.createdAt).toLocaleDateString()}</div>
                                        </TableCell>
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
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
