
'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Settings, User, MapPin, Globe, Loader2, Save } from 'lucide-react';
import { useFirebase, useDoc, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { states, cities } from '@/lib/locations';

const profileSchema = z.object({
  displayName: z.string().min(1, { message: 'Please enter your name.' }),
  state: z.string().min(1, { message: 'Please select your state.' }),
  city: z.string().min(1, { message: 'Please select your city.' }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const [isUpdating, setIsUpdating] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: '',
      state: '',
      city: '',
    },
  });

  // Update form values when user data is loaded
  useEffect(() => {
    if (userData) {
      form.reset({
        displayName: userData.displayName || '',
        state: userData.state || '',
        city: userData.city || '',
      });
    }
  }, [userData, form]);

  const selectedState = form.watch('state');
  const availableCities = selectedState ? cities[selectedState] || [] : [];

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user || !firestore) return;

    setIsUpdating(true);
    const userDocRef = doc(firestore, 'users', user.uid);

    const updateData = {
      displayName: data.displayName,
      state: data.state,
      city: data.city,
      updatedAt: new Date().toISOString(),
    };

    setDoc(userDocRef, updateData, { merge: true })
      .then(() => {
        toast({
          title: 'Profile Updated',
          description: 'Your settings have been successfully saved.',
        });
      })
      .catch(async (err) => {
        const permissionError = new FirestorePermissionError({
          path: userDocRef.path,
          operation: 'update',
          requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  if (isUserLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Account Settings
          </CardTitle>
          <CardDescription>
            Manage your personal information and application preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <User className="h-4 w-4" /> Full Name
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input value={userData?.email || ''} disabled className="bg-muted" />
                    </FormControl>
                    <FormDescription>
                      Email address cannot be changed. Contact support for help.
                    </FormDescription>
                  </FormItem>
                </div>

                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Globe className="h-4 w-4" /> Registered State
                        </FormLabel>
                        <Select
                          key={`state-${userData?.state}`}
                          onValueChange={(v) => {
                            field.onChange(v);
                            form.setValue('city', '');
                          }}
                          defaultValue={userData?.state}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select State" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {states.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                {s.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" /> Home City
                        </FormLabel>
                        <Select
                          key={`city-${userData?.state}-${userData?.city}`}
                          onValueChange={field.onChange}
                          defaultValue={userData?.city}
                          value={field.value}
                          disabled={!selectedState}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select City" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableCities.map((c) => (
                              <SelectItem key={c.value} value={c.value}>
                                {c.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-destructive text-lg">Account Role</CardTitle>
          <CardDescription>
            Your current platform permissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <div className="flex items-center gap-2">
              <span className="text-sm font-medium uppercase tracking-wider px-2 py-1 bg-background border rounded text-muted-foreground">
                {userData?.role || 'Citizen'}
              </span>
              <p className="text-xs text-muted-foreground">
                Role-based permissions are assigned at signup and cannot be changed here.
              </p>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
