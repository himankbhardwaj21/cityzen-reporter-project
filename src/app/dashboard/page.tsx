'use client';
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
import { ListChecks, Award, Hourglass, BarChart3, LineChart } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, ResponsiveContainer } from "recharts";


const issues = [
  { id: "IS-001", title: "Large pothole on Main St", category: "Pothole", status: "Resolved", date: "2024-05-20" },
  { id: "IS-002", title: "Streetlight out at 5th and Oak", category: "Streetlight", status: "In-progress", date: "2024-05-22" },
  { id: "IS-003", title: "Overflowing garbage can", category: "Garbage", status: "Pending", date: "2024-05-23" },
  { id: "IS-004", title: "Water leakage from fire hydrant", category: "Water Leakage", status: "In-progress", date: "2024-05-23" },
  { id: "IS-005", title: "Fallen tree branch blocking sidewalk", category: "Other", status: "Resolved", date: "2024-05-19" },
];

const chartData = [
    { month: "Jan", issues: 18 },
    { month: "Feb", issues: 21 },
    { month: "Mar", issues: 32 },
    { month: "Apr", issues: 25 },
    { month: "May", issues: 41 },
    { month: "Jun", issues: 35 },
];
  

const chartConfig = {
    issues: {
        label: "Issues",
        color: "hsl(var(--primary))",
    },
};


export default function DashboardPage() {
  return (
    <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Issues Reported</CardTitle>
                    <ListChecks className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">12</div>
                    <p className="text-xs text-muted-foreground">+2 from last month</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Issues Resolved</CardTitle>
                    <Hourglass className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">8</div>
                    <p className="text-xs text-muted-foreground">75% resolution rate</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reward Points</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">1250</div>
                    <p className="text-xs text-muted-foreground">Top 10% of reporters</p>
                </CardContent>
            </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="lg:col-span-4">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Issue Trends
                    </CardTitle>
                    <CardDescription>Monthly reported issues this year.</CardDescription>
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
                                tickFormatter={(value) => value.slice(0, 3)}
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
                    <CardTitle>Recent Issues</CardTitle>
                    <CardDescription>A summary of your latest reports.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Issue</TableHead>
                                <TableHead className="hidden sm:table-cell">Category</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {issues.slice(0, 4).map(issue => (
                                <TableRow key={issue.id}>
                                    <TableCell>
                                        <div className="font-medium">{issue.title}</div>
                                        <div className="text-sm text-muted-foreground md:hidden">{issue.category}</div>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">{issue.category}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={
                                                issue.status === 'Resolved' ? 'default' : 
                                                issue.status === 'In-progress' ? 'secondary' : 'outline'
                                            }
                                            className={
                                                issue.status === 'Resolved' ? 'bg-green-500/20 text-green-700 border-transparent' :
                                                issue.status === 'In-progress' ? 'bg-amber-500/20 text-amber-700 border-transparent' : ''
                                            }
                                        >
                                            {issue.status}
                                        </Badge>
                                    </TableCell>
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
