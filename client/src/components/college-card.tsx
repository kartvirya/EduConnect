import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Users, BookOpen, Eye, GraduationCap, Send } from "lucide-react";
import type { College } from "@shared/schema";

interface CollegeCardProps {
  college: College;
  onViewDetails: (college: College) => void;
  onApply: (college: College) => void;
  onRefer?: (college: College) => void;
}

export default function CollegeCard({ college, onViewDetails, onApply, onRefer }: CollegeCardProps) {
  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
              {college.name}
            </CardTitle>
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
              <span className="truncate">{college.city}, {college.state}</span>
            </div>
          </div>
          {college.isApproved && (
            <Badge variant="secondary" className="ml-2 flex-shrink-0">
              <GraduationCap className="h-3 w-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        {college.description && (
          <p className="text-sm text-gray-600 line-clamp-3 mb-4">
            {college.description}
          </p>
        )}

        <div className="space-y-2">
          {college.established && (
            <div className="flex items-center text-sm text-gray-600">
              <Star className="h-4 w-4 mr-2 text-amber-500" />
              <span>Established {college.established}</span>
            </div>
          )}
          
          {college.totalStudents && (
            <div className="flex items-center text-sm text-gray-600">
              <Users className="h-4 w-4 mr-2 text-blue-500" />
              <span>{college.totalStudents.toLocaleString()} students</span>
            </div>
          )}

          {college.website && (
            <div className="flex items-center text-sm text-gray-600">
              <BookOpen className="h-4 w-4 mr-2 text-green-500" />
              <a 
                href={college.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline truncate"
              >
                Visit Website
              </a>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-4 flex flex-col gap-2">
        <div className="flex space-x-2 w-full">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onViewDetails(college)}
            className="flex-1 flex items-center gap-2"
          >
            <Eye className="h-4 w-4" />
            View Details
          </Button>
          <Button 
            onClick={() => onApply(college)} 
            size="sm"
            className="flex-1"
            disabled={!college.isApproved}
          >
            Apply Now
          </Button>
        </div>
        {onRefer && (
          <Button 
            variant="outline"
            size="sm"
            onClick={() => onRefer(college)}
            className="w-full flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
          >
            <Send className="h-4 w-4" />
            Refer & Earn ₹500
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}