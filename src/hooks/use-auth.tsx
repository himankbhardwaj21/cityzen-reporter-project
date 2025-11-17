"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {loading ? <AuthLoader /> : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

const AuthLoader = () => (
    <div className="flex flex-col min-h-screen">
        <header className="px-4 lg:px-6 h-16 flex items-center border-b">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="ml-3 h-6 w-40" />
            <div className="ml-auto flex gap-4 sm:gap-6">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
            </div>
        </header>
        <main className="flex-1">
            <div className="w-full h-[80vh] min-h-[600px] flex items-center justify-center bg-muted">
                <div className="container px-4 md:px-6 text-center space-y-6">
                    <Skeleton className="h-16 w-3/4 mx-auto" />
                    <Skeleton className="h-8 w-1/2 mx-auto" />
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Skeleton className="h-12 w-40" />
                        <Skeleton className="h-12 w-40" />
                    </div>
                </div>
            </div>
        </main>
    </div>
);
