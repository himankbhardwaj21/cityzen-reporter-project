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
import { Shield } from "lucide-react"

const issues = [
  { id: "IS-001", title: "Large pothole on Main St", category: "Pothole", status: "Resolved", priority: "High" },
  { id: "IS-002", title: "Streetlight out at 5th and Oak", category: "Streetlight", status: "In-progress", priority: "Medium" },
  { id: "IS-003", title: "Overflowing garbage can", category: "Garbage", status: "Pending", priority: "Low" },
  { id: "IS-004", title: "Water leakage from fire hydrant", category: "Water Leakage", status: "In-progress", priority: "High" },
  { id: "IS-005", title: "Fallen tree branch blocking sidewalk", category: "Other", status: "Resolved", priority: "Medium" },
  { id: "IS-006", title: "Graffiti on park bench", category: "Vandalism", status: "Pending", priority: "Low" },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Admin Dashboard
          </CardTitle>
          <CardDescription>
            Manage and monitor all reported civic issues.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Issue ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issues.map((issue) => (
                <TableRow key={issue.id}>
                  <TableCell className="font-medium">{issue.id}</TableCell>
                  <TableCell>{issue.title}</TableCell>
                  <TableCell>{issue.category}</TableCell>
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
                  <TableCell>
                    <Badge
                      variant={
                        issue.priority === 'High' ? 'destructive' :
                        issue.priority === 'Medium' ? 'secondary' : 'outline'
                      }
                    >
                      {issue.priority}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
