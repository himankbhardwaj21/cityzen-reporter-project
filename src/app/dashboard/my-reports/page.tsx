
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
import { FileText } from "lucide-react"

const myIssues = [
  { id: "IS-001", title: "Large pothole on Main St", category: "Pothole", status: "Resolved", date: "2024-05-20" },
  { id: "IS-002", title: "Streetlight out at 5th and Oak", category: "Streetlight", status: "In-progress", date: "2024-05-22" },
  { id: "IS-003", title: "Overflowing garbage can", category: "Garbage", status: "Pending", date: "2024-05-23" },
];

export default function MyReportsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            My Reported Issues
          </CardTitle>
          <CardDescription>
            A history of all the issues you have reported.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myIssues.map((issue) => (
                <TableRow key={issue.id}>
                  <TableCell className="font-medium">{issue.date}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
