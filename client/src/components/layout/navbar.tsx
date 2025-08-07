import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  GraduationCap, 
  LayoutDashboard, 
  Search, 
  FileText, 
  Users, 
  Building2, 
  Settings,
  LogOut 
} from "lucide-react";

interface NavbarProps {
  role: 'student' | 'college' | 'admin';
}

export default function Navbar({ role }: NavbarProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  const getNavItems = () => {
    switch (role) {
      case 'student':
        return [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/search", label: "Search Colleges", icon: Search },
          { href: "/applications", label: "Applications", icon: FileText },
          { href: "/referrals", label: "Referrals", icon: Users },
        ];
      case 'college':
        return [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/applications", label: "Applications", icon: FileText },
          { href: "/profile", label: "Profile", icon: Building2 },
          { href: "/courses", label: "Courses", icon: Settings },
        ];
      case 'admin':
        return [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/colleges", label: "Colleges", icon: Building2 },
          { href: "/students", label: "Students", icon: Users },
          { href: "/referrals", label: "Referrals", icon: Users },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link href="/dashboard" className="flex items-center">
                <GraduationCap className="h-8 w-8 text-primary mr-2" />
                <h1 className="text-xl font-bold text-gray-900">
                  EduConnect {role === 'admin' && 'Admin'}
                </h1>
              </Link>
            </div>
            <div className="hidden md:ml-10 md:flex md:space-x-8">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}>
                  <a
                    className={`${
                      location === href
                        ? "text-primary border-b-2 border-primary"
                        : "text-gray-500 hover:text-gray-700"
                    } py-4 px-1 text-sm font-medium flex items-center gap-2`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </a>
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {user?.profileImageUrl && (
                <img 
                  className="h-8 w-8 rounded-full object-cover" 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                />
              )}
              <span className="text-sm font-medium text-gray-700">
                {user?.firstName} {user?.lastName}
              </span>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
