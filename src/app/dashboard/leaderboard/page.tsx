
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Trophy, Award } from "lucide-react"

const leaderboardData = [
  { rank: 1, user: "Alice Johnson", points: 2580, avatar: "/avatars/01.png", initials: "AJ" },
  { rank: 2, user: "Bob Williams", points: 2310, avatar: "/avatars/02.png", initials: "BW" },
  { rank: 3, user: "Charlie Brown", points: 2150, avatar: "/avatars/03.png", initials: "CB" },
  { rank: 4, user: "Diana Prince", points: 1980, avatar: "/avatars/04.png", initials: "DP" },
  { rank: 5, user: "Ethan Hunt", points: 1760, avatar: "/avatars/05.png", initials: "EH" },
  { rank: 6, user: "You", points: 1250, avatar: "", initials: "ME", isCurrentUser: true },
];

export default function LeaderboardPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          Leaderboard
        </CardTitle>
        <CardDescription>
          See who the top civic reporters are in your community.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Rank</TableHead>
              <TableHead>User</TableHead>
              <TableHead className="text-right">Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboardData.map((entry) => (
              <TableRow key={entry.rank} className={entry.isCurrentUser ? "bg-primary/10" : ""}>
                <TableCell className="font-bold text-lg">{entry.rank}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={entry.avatar} />
                      <AvatarFallback>{entry.initials}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{entry.user}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1 font-semibold">
                    <Award className="h-4 w-4 text-amber-400" />
                    {entry.points}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
