'use client';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Trophy, Award, Gift, Loader2 } from "lucide-react"
import { useCollection, useDoc, useFirebase, useMemoFirebase } from "@/firebase"
import { collection, doc, updateDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

const POINTS_PER_RUPEE = 10;
const MINIMUM_REDEEM_RUPEES = 100;
const MINIMUM_REDEEM_POINTS = MINIMUM_REDEEM_RUPEES * POINTS_PER_RUPEE;


export default function LeaderboardPage() {
    const { firestore, user: currentUser } = useFirebase();
    const { toast } = useToast();
    const [isRedeeming, setIsRedeeming] = useState(false);

    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'users');
    }, [firestore]);

    const { data: users, isLoading: usersLoading } = useCollection(usersQuery);

    const currentUserDocRef = useMemoFirebase(() => {
        if (!firestore || !currentUser) return null;
        return doc(firestore, 'users', currentUser.uid);
    }, [firestore, currentUser]);

    const { data: userData, isLoading: userLoading } = useDoc(currentUserDocRef);
    
    const leaderboardData = users
    ? [...users]
        .sort((a, b) => (b.rewardPoints || 0) - (a.rewardPoints || 0))
        .map((user, index) => ({
          ...user,
          rank: index + 1,
          isCurrentUser: user.id === currentUser?.uid,
        }))
    : [];

    const getInitials = (name: string | null) => {
        if (!name) return 'U';
        const names = name.split(' ');
        if (names.length > 1) {
          return `${names[0][0]}${names[names.length - 1][0]}`;
        }
        return name.substring(0, 2);
    };

    const handleRedeem = async () => {
        if (!userData || !firestore || !currentUser) return;
    
        if (userData.rewardPoints >= MINIMUM_REDEEM_POINTS) {
          setIsRedeeming(true);
          try {
            const userDocRef = doc(firestore, 'users', currentUser.uid);
            const newPoints = userData.rewardPoints - MINIMUM_REDEEM_POINTS;
            await updateDoc(userDocRef, {
              rewardPoints: newPoints
            });
            toast({
              title: "Redemption Successful!",
              description: `₹${MINIMUM_REDEEM_RUPEES} has been redeemed. Your new balance is ${newPoints} points.`,
            });
          } catch (error) {
            console.error("Redemption error:", error);
            toast({
              variant: "destructive",
              title: "Redemption Failed",
              description: "There was an error processing your redemption. Please try again.",
            });
          } finally {
            setIsRedeeming(false);
          }
        }
      };
      
    const redeemableAmount = userData ? Math.floor(userData.rewardPoints / POINTS_PER_RUPEE) : 0;


  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Gift className="h-5 w-5 text-primary" />
                    My Rewards
                </CardTitle>
                <CardDescription>
                    Redeem your points for cash rewards. 10 points = ₹1.
                </CardDescription>
            </CardHeader>
            {userLoading ? (
                <CardContent>
                    <Loader2 className="h-6 w-6 animate-spin" />
                </CardContent>
            ) : (
                <>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center p-4 border rounded-lg">
                        <div>
                            <p className="text-sm text-muted-foreground">Your Points</p>
                            <p className="text-2xl font-bold">{userData?.rewardPoints || 0}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Redeemable Value</p>
                            <p className="text-2xl font-bold">₹{redeemableAmount}</p>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        You need a minimum of {MINIMUM_REDEEM_POINTS} points (₹{MINIMUM_REDEEM_RUPEES}) to redeem.
                    </p>
                </CardContent>
                <CardFooter>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button disabled={redeemableAmount < MINIMUM_REDEEM_RUPEES || isRedeeming}>
                            {isRedeeming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Gift className="mr-2 h-4 w-4" />}
                            Redeem ₹{MINIMUM_REDEEM_RUPEES}
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Redemption</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to redeem {MINIMUM_REDEEM_POINTS} points for ₹{MINIMUM_REDEEM_RUPEES}? This action cannot be undone.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleRedeem}>Confirm</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                </CardFooter>
                </>
            )}
        </Card>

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
                {usersLoading ? (
                     <div className="flex justify-center items-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                     </div>
                ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className="w-[80px]">Rank</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead className="text-right">Points</TableHead>
                        <TableHead className="text-right">Redeemable</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {leaderboardData.map((entry) => (
                        <TableRow key={entry.id} className={entry.isCurrentUser ? "bg-primary/10" : ""}>
                            <TableCell className="font-bold text-lg">{entry.rank}</TableCell>
                            <TableCell>
                            <div className="flex items-center gap-3">
                                <Avatar>
                                <AvatarImage src={entry.profileImageUrl} />
                                <AvatarFallback>{getInitials(entry.displayName)}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{entry.displayName} {entry.isCurrentUser ? "(You)" : ""}</span>
                            </div>
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1 font-semibold">
                                    <Award className="h-4 w-4 text-amber-400" />
                                    {entry.rewardPoints || 0}
                                </div>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                                ₹{Math.floor((entry.rewardPoints || 0) / POINTS_PER_RUPEE)}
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
