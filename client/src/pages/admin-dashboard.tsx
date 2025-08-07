import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import StatsCard from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Users, Handshake, DollarSign } from "lucide-react";
import type { College, Referral } from "@shared/schema";

export default function AdminDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // Redirect to home if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalColleges: number;
    totalStudents: number;
    totalReferrals: number;
    totalRevenue: string;
  }>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  // Fetch pending colleges
  const { data: pendingColleges = [], isLoading: pendingCollegesLoading } = useQuery<College[]>({
    queryKey: ["/api/admin/colleges/pending"],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  // Fetch pending referrals
  const { data: pendingReferrals = [], isLoading: pendingReferralsLoading } = useQuery<Referral[]>({
    queryKey: ["/api/admin/referrals/pending"],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  // Approve college mutation
  const approveCollegeMutation = useMutation({
    mutationFn: async (collegeId: string) => {
      await apiRequest('PATCH', `/api/colleges/${collegeId}`, { isApproved: true });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "College approved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/colleges/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to approve college",
        variant: "destructive",
      });
    },
  });

  // Reject college mutation
  const rejectCollegeMutation = useMutation({
    mutationFn: async (collegeId: string) => {
      await apiRequest('PATCH', `/api/colleges/${collegeId}`, { isApproved: false, isActive: false });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "College rejected successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/colleges/pending"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to reject college",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated || user?.role !== 'admin') {
    return <div>Loading...</div>;
  }

  const handleApproveCollege = (collegeId: string) => {
    approveCollegeMutation.mutate(collegeId);
  };

  const handleRejectCollege = (collegeId: string) => {
    rejectCollegeMutation.mutate(collegeId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="admin" />

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white mb-6">
          <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
          <p className="text-purple-100">Manage the entire platform, oversee colleges and students</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsLoading ? (
            <div className="col-span-4">Loading stats...</div>
          ) : (
            <>
              <StatsCard
                title="Total Colleges"
                value={stats?.totalColleges || 0}
                icon={Building2}
                color="blue"
              />
              <StatsCard
                title="Active Students"
                value={stats?.totalStudents || 0}
                icon={Users}
                color="green"
              />
              <StatsCard
                title="Successful Referrals"
                value={stats?.totalReferrals || 0}
                icon={Handshake}
                color="yellow"
              />
              <StatsCard
                title="Platform Revenue"
                value={`₹${parseFloat(stats?.totalRevenue || '0').toLocaleString()}`}
                icon={DollarSign}
                color="green"
              />
            </>
          )}
        </div>

        {/* Management Sections */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          {/* Pending College Approvals */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Pending College Approvals</CardTitle>
              <Button variant="outline" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              {pendingCollegesLoading ? (
                <div>Loading pending colleges...</div>
              ) : pendingColleges.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No pending college approvals.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingColleges.slice(0, 5).map((college: College) => (
                    <div 
                      key={college.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                          {college.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{college.name}</h4>
                          <p className="text-sm text-gray-500">{college.city}, {college.state}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleApproveCollege(college.id)}
                          disabled={approveCollegeMutation.isPending}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectCollege(college.id)}
                          disabled={rejectCollegeMutation.isPending}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Referral Management */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Pending Referral Payouts</CardTitle>
              <Button variant="outline" size="sm">Process All</Button>
            </CardHeader>
            <CardContent>
              {pendingReferralsLoading ? (
                <div>Loading pending referrals...</div>
              ) : pendingReferrals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No pending referral payouts.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingReferrals.slice(0, 5).map((referral: Referral) => (
                    <div 
                      key={referral.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                          R
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Student Referrer</h4>
                          <p className="text-sm text-gray-500">Referred student to college</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-semibold text-gray-900">
                          ₹{parseFloat(referral.amount || '0').toLocaleString()}
                        </span>
                        <Button size="sm" variant="outline">
                          Pay
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Platform Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">+23%</div>
                <p className="text-gray-600">Monthly Growth</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-secondary mb-2">12.5%</div>
                <p className="text-gray-600">Application Conversion</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600 mb-2">2.8</div>
                <p className="text-gray-600">Avg Referrals/Student</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
