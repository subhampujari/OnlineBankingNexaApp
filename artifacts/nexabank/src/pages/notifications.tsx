import React from "react";
import { useGetNotifications, useMarkNotificationRead } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { Bell, Info, AlertTriangle, CheckCircle, ArrowRightLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Notifications() {
  const { data: notifications, isLoading } = useGetNotifications();
  const markReadMutation = useMarkNotificationRead();
  const queryClient = useQueryClient();

  const handleMarkRead = (id: number, isRead: boolean) => {
    if (isRead) return;
    markReadMutation.mutate({ notificationId: id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/notifications"] })
    });
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-success" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-primary" />;
      case 'error': return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case 'transaction': return <ArrowRightLeft className="h-5 w-5 text-white" />;
      default: return <Info className="h-5 w-5 text-blue-400" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">Notifications</h1>
            <p className="text-muted-foreground">Stay updated on your account activity</p>
          </div>
        </div>

        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center animate-pulse">Loading...</div>
          ) : notifications?.length === 0 ? (
            <div className="p-16 text-center text-muted-foreground flex flex-col items-center">
               <Bell className="h-12 w-12 opacity-20 mb-4" />
               <p>You're all caught up. No new notifications.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {notifications?.map(note => (
                <div 
                  key={note.id} 
                  onClick={() => handleMarkRead(note.id, note.isRead)}
                  className={`p-6 flex gap-4 transition-colors cursor-pointer ${note.isRead ? 'opacity-60 bg-transparent' : 'bg-primary/5 hover:bg-primary/10'}`}
                >
                  <div className="mt-1 shrink-0">
                    {getIcon(note.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={`font-medium ${!note.isRead ? 'text-white' : 'text-white/80'}`}>{note.title}</h4>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                        {format(new Date(note.createdAt), 'MMM dd, HH:mm')}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{note.message}</p>
                  </div>
                  {!note.isRead && (
                    <div className="shrink-0 flex items-center">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
