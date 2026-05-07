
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
import { ListChecks, Award, Hourglass, BarChart3, Loader2, Megaphone } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, ResponsiveContainer } from "recharts";
import { useCollection, useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc, query, where } from "firebase/firestore";
import { format, subMonths } from "date-fns";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from "@/lib/utils";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartConfig = {
  issues: {
    label: "Reports",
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
    return query(collection(firestore, 'issueReports'), where('userId', '==', user.uid));
  }, [firestore, user]);

  const { data: userData, isLoading: userLoading } = useDoc(userDocRef);
  const { data: reports, isLoading: reportsLoading } = useCollection(reportsQuery);

  const stats = {
    total: reports?.length || 0,
    resolved: reports?.filter(r => r.status === 'Resolved').length || 0,
    pending: reports?.filter(r => r.status === 'Pending').length || 0,
    points: userData?.rewardPoints || 0
  };

  const chartData = useMemo(() => {
    if (!reports) return [];
    const months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      return { month: format(date, 'MMM'), monthKey: format(date, 'yyyy-MM'), issues: 0 };
    });
    reports.forEach(report => {
      if (report.createdAt) {
        try {
            const reportMonthKey = format(new Date(report.createdAt), 'yyyy-MM');
            const monthEntry = months.find(m => m.monthKey === reportMonthKey);
            if (monthEntry) monthEntry.issues += 1;
        } catch (e) {
            console.error("Invalid date in report:", report.createdAt);
        }
      }
    });
    return months;
  }, [reports]);

  if (userLoading || reportsLoading) {
    return (
        <div className="flex h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                        Total Reports
                        <Megaphone className="h-4 w-4 text-muted-foreground" />
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.total}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                        Resolved
                        <ListChecks className="h-4 w-4 text-green-500" />
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                        Pending
                        <Hourglass className="h-4 w-4 text-amber-500" />
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
                </CardContent>
            </Card>
            <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center justify-between text-primary">
                        Reward Points
                        <Award className="h-4 w-4 text-primary" />
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-primary">{stats.points}</div>
                </CardContent>
            </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-7">
            <Card className="lg:col-span-4">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        Reporting Activity
                    </CardTitle>
                    <CardDescription>Number of issues reported over the last 6 months.</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] pt-4">
                    <ChartContainer config={chartConfig} className="h-full w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'currentColor' }} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="issues" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
            
            <Card className="lg:col-span-3">
                <CardHeader>
                    <CardTitle>Recent History</CardTitle>
                    <CardDescription>Your latest submissions and their status.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableBody>
                            {reports?.slice(0, 5).map(report => (
                                <TableRow key={report.id}>
                                    <TableCell>
                                        <div className="space-y-1">
                                            <p className="capitalize text-sm font-medium">{report.category}</p>
                                            <p className="text-[10px] text-muted-foreground">
                                                {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : 'N/A'}
                                            </p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge 
                                            variant={report.status === 'Resolved' ? 'default' : 'outline'} 
                                            className={cn(
                                                "text-[10px] capitalize",
                                                report.status === 'Resolved' ? "bg-green-500/20 text-green-700 border-transparent" :
                                                report.status === 'In-progress' ? "bg-blue-500/20 text-blue-700 border-transparent" : ""
                                            )}
                                        >
                                            {report.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {(!reports || reports.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={2} className="text-center py-8 text-muted-foreground text-xs italic">
                                        No reports found. Start by clicking "Report New Issue".
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    {reports && reports.length > 5 && (
                        <div className="pt-4 text-center">
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/dashboard/my-reports">View All Reports</Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
