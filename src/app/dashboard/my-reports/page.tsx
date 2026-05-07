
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
import { 
  FileText, 
  Loader2, 
  Clock, 
  Eye, 
  MapPin, 
  Tag, 
  Calendar,
  Image as ImageIcon
} from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { getStateLabel, getCityLabel } from "@/lib/locations"
import { cn } from "@/lib/utils";

export default function MyReportsPage() {
  const { firestore, user } = useFirebase();

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // Query the flat root collection filtered by userId
    return query(collection(firestore, 'issueReports'), where('userId', '==', user.uid));
  }, [firestore, user]);

  const { data: reports, isLoading } = useCollection(reportsQuery);

  const sortedReports = reports ? [...reports].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  return (
    <div className="space-y-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            My Reported Issues
          </CardTitle>
          <CardDescription>
            A complete history of all civic issues you have submitted and their current resolution status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
              <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
          ) : !reports || reports.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border-2 border-dashed rounded-lg">
                  <FileText className="mx-auto h-12 w-12 opacity-20 mb-4" />
                  <p>You haven't reported any issues yet.</p>
              </div>
          ) : (
              <Table>
              <TableHeader>
                  <TableRow>
                  <TableHead>Date Reported</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Status Updated On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                  {sortedReports.map((report) => (
                  <TableRow key={report.id}>
                      <TableCell className="text-xs">
                          {new Date(report.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-medium capitalize">{report.category}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{report.location}</TableCell>
                      <TableCell>
                      <Badge
                          variant={
                          report.status === 'Resolved' ? 'default' :
                          report.status === 'In-progress' ? 'secondary' : 'outline'
                          }
                          className={cn(
                          "capitalize",
                          report.status === 'Resolved' ? 'bg-green-500/20 text-green-700 border-transparent' :
                          report.status === 'In-progress' ? 'bg-amber-500/20 text-amber-700 border-transparent' : ''
                          )}
                      >
                          {report.status}
                      </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground italic">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {report.updatedAt ? new Date(report.updatedAt).toLocaleString() : 'N/A'}
                          </div>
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
                                      <DialogTitle className="flex items-center gap-2 capitalize">
                                        <Tag className="h-5 w-5" />
                                        {report.category}
                                      </DialogTitle>
                                      <DialogDescription asChild>
                                          <div className="space-y-1 text-sm text-muted-foreground">
                                              <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                Reported on {new Date(report.createdAt).toLocaleString()}
                                              </div>
                                              {report.updatedAt && (
                                                  <div className="text-xs text-primary font-medium italic flex items-center gap-1">
                                                      <Clock className="h-3 w-3" />
                                                      Last updated: {new Date(report.updatedAt).toLocaleString()}
                                                  </div>
                                              )}
                                          </div>
                                      </DialogDescription>
                                  </DialogHeader>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                      <div className="space-y-4">
                                          <div>
                                              <h4 className="text-sm font-semibold mb-1 flex items-center gap-2">
                                                <FileText className="h-4 w-4" /> Description
                                              </h4>
                                              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                                                  {report.description}
                                              </p>
                                          </div>
                                          <div className="space-y-2">
                                              <h4 className="text-sm font-semibold flex items-center gap-2">
                                                <MapPin className="h-4 w-4" /> Location
                                              </h4>
                                              <p className="text-sm text-muted-foreground">
                                                {report.location}
                                                <br />
                                                <span className="text-xs opacity-70">{getCityLabel(report.state, report.city)}, {getStateLabel(report.state)}</span>
                                              </p>
                                          </div>
                                          <div className="flex gap-4">
                                              <div>
                                                  <h4 className="text-sm font-semibold mb-1">Status</h4>
                                                  <Badge className="capitalize">{report.status}</Badge>
                                              </div>
                                              <div>
                                                  <h4 className="text-sm font-semibold mb-1">Priority</h4>
                                                  <Badge variant="outline">{report.priority}</Badge>
                                              </div>
                                          </div>
                                      </div>
                                      <div className="space-y-2">
                                          <h4 className="text-sm font-semibold flex items-center gap-2">
                                            <ImageIcon className="h-4 w-4" /> Evidence Image
                                          </h4>
                                          {report.imageUrl ? (
                                              <div className="rounded-lg overflow-hidden border bg-black/5">
                                                  <img 
                                                    src={report.imageUrl} 
                                                    alt="Issue visual" 
                                                    className="w-full h-auto object-contain max-h-[300px]" 
                                                  />
                                              </div>
                                          ) : (
                                              <div className="w-full aspect-video bg-muted rounded-lg flex flex-col items-center justify-center text-muted-foreground text-sm border-2 border-dashed">
                                                  <ImageIcon className="h-8 w-8 opacity-20 mb-2" />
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
  );
}
