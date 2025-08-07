import { Button } from "@/components/ui/button";
import { GraduationCap, LogOut, User, Shield, Building } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface NavbarProps {
  role: string;
}

export default function Navbar({ role }: NavbarProps) {
  const { user } = useAuth();

  const getRoleIcon = () => {
    switch (role) {
      case 'admin':
        return <Shield className="h-5 w-5" />;
      case 'college':
        return <Building className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  const getRoleLabel = () => {
    switch (role) {
      case 'admin':
        return 'Admin Dashboard';
      case 'college':
        return 'College Dashboard';
      default:
        return 'Student Dashboard';
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">EduConnect</span>
            </div>
            <div className="ml-6 flex items-center space-x-2">
              {getRoleIcon()}
              <span className="text-sm font-medium text-gray-700">{getRoleLabel()}</span>
            </div>
          </div>

          {/* Right side - User menu */}
          <div className="flex items-center space-x-4">
            {user && (
              <div className="flex items-center space-x-3">
                <div className="text-sm">
                  <p className="font-medium text-gray-900">
                    {user.firstName || user.lastName 
                      ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                      : user.email
                    }
                  </p>
                  <p className="text-gray-500 capitalize">{role}</p>
                </div>
                {user.profileImageUrl && (
                  <img
                    className="h-8 w-8 rounded-full object-cover"
                    src={user.profileImageUrl}
                    alt="Profile"
                  />
                )}
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}