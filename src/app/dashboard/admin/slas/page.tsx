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
import { Timer, Loader2, AlertCircle, Clock } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collection } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"

export default function SLAManagementPage() {
  const { firestore } = useFirebase();

  const slasQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'slas');
  }, [firestore]);

  const { data: slas, isLoading } = useCollection(slasQuery);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5" />
            SLA Configuration
          </CardTitle>
          <CardDescription>
            Define resolution time targets for different civic issue categories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !slas || slas.length === 0 ? (
            <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <AlertCircle className="h-10 w-10 mx-auto opacity-20 mb-4" />
              <p>No SLA targets defined yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Resolution Target</TableHead>
                  <TableHead>Escalation Levels</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {slas.map((sla) => (
                  <TableRow key={sla.id}>
                    <TableCell className="font-semibold">{sla.issueCategory}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-primary" />
                        {sla.resolutionTimeHours} Hours
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {sla.escalationLadder?.map((level: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-[9px]">
                            L{i+1}: {level}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Active</Badge>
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
