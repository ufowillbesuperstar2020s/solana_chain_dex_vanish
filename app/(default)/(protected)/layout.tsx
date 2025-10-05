'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/providers/user-provider';

interface ProtectedLayoutProps {
    children: React.ReactNode;
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
    const router = useRouter();
    const { isAuth, isLoading } = useUser();

    useEffect(() => {
        // Only redirect after loading is complete
        if (!isLoading && !isAuth) {
            router.push('/explore');
        }
    }, [isAuth, isLoading, router]);

    // Show loading or nothing while authentication state is being determined
    if (isLoading) {
        return null; // or return a loading spinner/component
    }

    // Don't render children if not authenticated to prevent flash of content
    if (!isAuth) {
        return null;
    }

    return <>{children}</>;
} 