import React, { useState, useEffect } from "react";
import { useGetUserProfile, useUpdateUserProfile } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Mail, Phone, MapPin, Building, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { data: profile, isLoading } = useGetUserProfile();
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", phone: "", address: "", city: "", country: ""
  });
  const { toast } = useToast();

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        phone: profile.phone || "",
        address: profile.address || "",
        city: profile.city || "",
        country: profile.country || ""
      });
    }
  }, [profile]);

  const updateMutation = useUpdateUserProfile({
    mutation: {
      onSuccess: () => toast({ title: "Profile Updated", description: "Your details have been saved." }),
      onError: () => toast({ title: "Update Failed", variant: "destructive" })
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ data: formData });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (isLoading) return <DashboardLayout>Loading...</DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-display font-bold mb-8">Profile Settings</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Card className="p-8 text-center flex flex-col items-center">
              <div className="h-32 w-32 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center text-4xl font-display font-bold text-primary mb-6">
                {profile?.firstName?.[0]}{profile?.lastName?.[0]}
              </div>
              <h2 className="text-xl font-bold">{profile?.firstName} {profile?.lastName}</h2>
              <p className="text-muted-foreground text-sm mb-4">{profile?.email}</p>
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs uppercase tracking-widest">
                {profile?.role}
              </span>
            </Card>
          </div>

          <div className="md:col-span-2">
            <Card className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">First Name</label>
                    <Input name="firstName" value={formData.firstName} onChange={handleChange} icon={<User className="h-4 w-4"/>} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Last Name</label>
                    <Input name="lastName" value={formData.lastName} onChange={handleChange} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Email (Read Only)</label>
                    <Input value={profile?.email || ""} disabled icon={<Mail className="h-4 w-4"/>} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Phone</label>
                    <Input name="phone" value={formData.phone} onChange={handleChange} icon={<Phone className="h-4 w-4"/>} />
                  </div>
                </div>

                <hr className="border-white/5" />

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Street Address</label>
                  <Input name="address" value={formData.address} onChange={handleChange} icon={<MapPin className="h-4 w-4"/>} />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">City</label>
                    <Input name="city" value={formData.city} onChange={handleChange} icon={<Building className="h-4 w-4"/>} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Country</label>
                    <Input name="country" value={formData.country} onChange={handleChange} icon={<Globe className="h-4 w-4"/>} />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" isLoading={updateMutation.isPending}>Save Changes</Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
