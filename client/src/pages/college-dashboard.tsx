import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import StatsCard from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Inbox, Star, TrendingUp, FileText, Plus } from "lucide-react";
import type { College, Application, CourseMaterial } from "@shared/schema";

export default function CollegeDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [profileForm, setProfileForm] = useState({
    name: '',
    description: '',
    location: '',
    established: '',
  });

  // Redirect to home if not authenticated or not college
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'college')) {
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

  // Fetch college profile
  const { data: college, isLoading: collegeLoading } = useQuery<College>({
    queryKey: ["/api/colleges/owner", user?.id],
    enabled: isAuthenticated && user?.role === 'college',
  });

  // Fetch applications
  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications/college", college?.id],
    enabled: isAuthenticated && !!college?.id,
  });

  // Fetch course materials
  const { data: materials = [], isLoading: materialsLoading } = useQuery<CourseMaterial[]>({
    queryKey: ["/api/colleges", college?.id, "materials"],
    enabled: isAuthenticated && !!college?.id,
  });

  // Update profile form when college data loads
  useEffect(() => {
    if (college) {
      setProfileForm({
        name: college.name || '',
        description: college.description || '',
        location: college.location || '',
        established: college.established?.toString() || '',
      });
    }
  }, [college]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updates: any) => {
      await apiRequest('PATCH', `/api/colleges/${college.id}`, updates);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/colleges"] });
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
        description: "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  // Update application status mutation
  const updateApplicationMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest('PATCH', `/api/applications/${id}`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Application status updated",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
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
        description: "Failed to update application",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated || user?.role !== 'college') {
    return <div>Loading...</div>;
  }

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileForm);
  };

  const handleApplicationAction = (id: string, status: string) => {
    updateApplicationMutation.mutate({ id, status });
  };

  const pendingApplications = applications.filter(app => app.status === 'pending');
  const totalCommission = parseFloat(college?.commissionRate || '0') * (college?.totalStudents || 0) * 100; // Simplified calculation

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="college" />

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-secondary to-green-600 rounded-lg p-6 text-white mb-6">
          <h2 className="text-2xl font-bold mb-2">
            Welcome, {college?.name || 'College'}!
          </h2>
          <p className="text-green-100">Manage your profile, review applications, and grow your student base</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Students"
            value={college?.totalStudents || 0}
            icon={Users}
            color="blue"
          />
          <StatsCard
            title="Pending Applications"
            value={pendingApplications.length}
            icon={Inbox}
            color="yellow"
          />
          <StatsCard
            title="Average Rating"
            value={college?.rating || '0.0'}
            icon={Star}
            color="green"
          />
          <StatsCard
            title="Commission Due"
            value={`₹${totalCommission.toLocaleString()}`}
            icon={TrendingUp}
            color="red"
          />
        </div>

        {/* Recent Applications Table */}
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Applications</CardTitle>
            <Button variant="outline" size="sm">View All</Button>
          </CardHeader>
          <CardContent>
            {applicationsLoading ? (
              <div>Loading applications...</div>
            ) : applications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No applications received yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Applied On</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.slice(0, 5).map((application: Application) => (
                    <TableRow key={application.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">Student Name</div>
                          <div className="text-sm text-gray-500">student@email.com</div>
                        </div>
                      </TableCell>
                      <TableCell>Course Name</TableCell>
                      <TableCell>
                        {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <span 
                          className={`px-2 py-1 text-xs rounded-full ${
                            application.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : application.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {application.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        {application.status === 'pending' && (
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleApplicationAction(application.id, 'approved')}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleApplicationAction(application.id, 'rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Profile Management & Course Materials */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College Name
                  </label>
                  <Input
                    value={profileForm.name}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter college name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <Textarea
                    rows={3}
                    value={profileForm.description}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter college description"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <Input
                      value={profileForm.location}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="City, State"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Established
                    </label>
                    <Input
                      value={profileForm.established}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, established: e.target.value }))}
                      placeholder="Year"
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  disabled={updateProfileMutation.isPending}
                >
                  {updateProfileMutation.isPending ? "Updating..." : "Update Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Course Materials
              </CardTitle>
            </CardHeader>
            <CardContent>
              {materialsLoading ? (
                <div>Loading materials...</div>
              ) : (
                <>
                  <div className="space-y-4 mb-4">
                    {materials.length === 0 ? (
                      <div className="text-center py-4 text-gray-500">
                        No course materials uploaded yet.
                      </div>
                    ) : (
                      materials.slice(0, 3).map((material: CourseMaterial) => (
                        <div 
                          key={material.id}
                          className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <FileText className="h-5 w-5 text-gray-400" />
                            <div>
                              <p className="font-medium text-gray-900">{material.title}</p>
                              <p className="text-sm text-gray-500">{material.description}</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full border-2 border-dashed border-gray-300 p-4 text-center text-gray-500 hover:border-gray-400 hover:text-gray-600"
                  >
                    <Plus className="h-6 w-6 mx-auto mb-2" />
                    Add New Material
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
