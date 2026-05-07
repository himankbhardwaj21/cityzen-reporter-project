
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
import { collection, doc, query, where } from "firebase/firestore";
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
    // Query root collection by userId
    return query(collection(firestore, 'issueReports'), where('userId', '==', user.uid));
  }, [firestore, user]);

  const { data: userData, isLoading: userLoading } = useDoc(userDocRef);
  const { data: reports, isLoading: reportsLoading } = useCollection(reportsQuery);

  const stats = {
    total: reports?.length || 0,
    resolved: reports?.filter(r => r.status === 'Resolved').length || 0,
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
        const reportMonthKey = format(new Date(report.createdAt), 'yyyy-MM');
        const monthEntry = months.find(m => m.monthKey === reportMonthKey);
        if (monthEntry) monthEntry.issues += 1;
      }
    });
    return months;
  }, [reports]);

  return (
    <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
            <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Reports</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
            <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Resolved</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.resolved}</div></CardContent></Card>
            <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Points</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-primary">{stats.points}</div></CardContent></Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-7">
            <Card className="lg:col-span-4">
                <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
                <CardContent className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <XAxis dataKey="month" hide />
                            <Bar dataKey="issues" fill="hsl(var(--primary))" radius={4} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            <Card className="lg:col-span-3">
                <CardHeader><CardTitle>Recent</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableBody>
                            {reports?.slice(0, 5).map(report => (
                                <TableRow key={report.id}>
                                    <TableCell className="capitalize text-xs">{report.category}</TableCell>
                                    <TableCell><Badge variant="outline" className="text-[10px]">{report.status}</Badge></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
