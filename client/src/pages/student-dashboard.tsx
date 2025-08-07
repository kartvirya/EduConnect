import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import CollegeSearch from "@/components/college-search";
import ApplicationModal from "@/components/application-modal";
import ReferralModal from "@/components/referral-modal";
import StatsCard from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  Users, 
  DollarSign, 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle,
  Eye,
  Send
} from "lucide-react";
import type { College, Application } from "@shared/schema";

export default function StudentDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);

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
  const { data: colleges = [], isLoading: collegesLoading } = useQuery<College[]>({
    queryKey: ["/api/colleges", { approved: "true" }],
    enabled: isAuthenticated,
  });

  // Fetch student applications
  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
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
    setSelectedCollege(college);
    setIsApplicationModalOpen(true);
  };

  const handleRefer = (college: College) => {
    setSelectedCollege(college);
    setIsReferralModalOpen(true);
  };

  const closeApplicationModal = () => {
    setSelectedCollege(null);
    setIsApplicationModalOpen(false);
  };

  const totalEarnings = (referrals as any[])
    .filter((r) => r.status === 'paid')
    .reduce((sum: number, r) => sum + parseFloat(r.amount || '0'), 0);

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
        <CollegeSearch 
          onViewDetails={handleViewDetails}
          onApply={handleApply}
          onRefer={handleRefer}
        />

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
                {applications.slice(0, 5).map((application) => (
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
                        {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Application Modal */}
      <ApplicationModal
        college={selectedCollege}
        isOpen={isApplicationModalOpen}
        onClose={() => setIsApplicationModalOpen(false)}
      />
      
      {/* Referral Modal */}
      <ReferralModal
        college={selectedCollege}
        isOpen={isReferralModalOpen}
        onClose={() => setIsReferralModalOpen(false)}
      />
    </div>
  );
}
