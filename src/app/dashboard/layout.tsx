
'use client';

import React, { useState } from 'react';
import SiteHeader from '@/components/site-header';
import { SiteSidebar } from '@/components/site-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { mockUser as initialMockUser } from '@/lib/data';
import type { User } from '@/lib/types';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User>(initialMockUser);

  const handleUserUpdate = (updatedUser: Partial<User>) => {
    setUser(prevUser => ({ ...prevUser, ...updatedUser }));
  };

  return (
    <SidebarProvider>
      <div className="h-screen flex flex-col">
        <SiteHeader user={user} />
        <div className="flex flex-1 overflow-hidden">
          <SiteSidebar />
          <SidebarInset>
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              {React.Children.map(children, (child) => {
                if (React.isValidElement(child)) {
                  // @ts-ignore
                  return React.cloneElement(child, { user, onUserUpdate: handleUserUpdate });
                }
                return child;
              })}
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
