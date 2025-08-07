import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/layout/navbar";
import StatsCard from "@/components/stats-card";
import CollegeCard from "@/components/college-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Send, Users, DollarSign, FileText } from "lucide-react";
import type { College, Application } from "@shared/schema";

export default function StudentDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  // Fetch colleges
  const { data: colleges = [], isLoading: collegesLoading } = useQuery({
    queryKey: ["/api/colleges?approved=true"],
    enabled: isAuthenticated,
  });

  // Fetch student applications
  const { data: applications = [], isLoading: applicationsLoading } = useQuery({
    queryKey: ["/api/applications/student"],
    enabled: isAuthenticated,
  });

  // Fetch referrals
  const { data: referrals = [], isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/referrals"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
  }

  const handleViewDetails = (college: College) => {
    // TODO: Navigate to college details page
    console.log("View details for:", college.name);
  };

  const handleApply = (college: College) => {
    // TODO: Open application modal
    console.log("Apply to:", college.name);
  };

  const totalEarnings = referrals
    .filter((r: any) => r.status === 'paid')
    .reduce((sum: number, r: any) => sum + parseFloat(r.amount || '0'), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="student" />

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-blue-600 rounded-lg p-6 text-white mb-6">
          <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
          <p className="text-blue-100">Discover your perfect college and earn rewards through referrals</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Colleges Viewed"
            value={colleges.length}
            icon={Search}
            color="blue"
          />
          <StatsCard
            title="Applications Sent"
            value={applications.length}
            icon={Send}
            color="green"
          />
          <StatsCard
            title="Referrals Made"
            value={referrals.length}
            icon={Users}
            color="yellow"
          />
          <StatsCard
            title="Earnings"
            value={`₹${totalEarnings.toLocaleString()}`}
            icon={DollarSign}
            color="green"
          />
        </div>

        {/* College Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Find Your Perfect College</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              <div className="flex-1">
                <Input 
                  placeholder="Search colleges, courses, or locations..." 
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All States" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maharashtra">Maharashtra</SelectItem>
                    <SelectItem value="karnataka">Karnataka</SelectItem>
                    <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                  </SelectContent>
                </Select>
                <Select>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Courses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="engineering">Engineering</SelectItem>
                    <SelectItem value="medical">Medical</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Search
                </Button>
              </div>
            </div>

            {/* College Results */}
            {collegesLoading ? (
              <div>Loading colleges...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {colleges.slice(0, 6).map((college: College) => (
                  <CollegeCard
                    key={college.id}
                    college={college}
                    onViewDetails={handleViewDetails}
                    onApply={handleApply}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Applications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Recent Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applicationsLoading ? (
              <div>Loading applications...</div>
            ) : applications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No applications submitted yet. Start by searching for colleges above!
              </div>
            ) : (
              <div className="space-y-4">
                {applications.slice(0, 5).map((application: Application) => (
                  <div 
                    key={application.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                        C
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">College Name</h4>
                        <p className="text-sm text-gray-500">Course Name</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span 
                        className={`px-3 py-1 text-xs rounded-full ${
                          application.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : application.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {application.status}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(application.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
