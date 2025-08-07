import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, MapPin } from "lucide-react";
import type { College } from "@shared/schema";

interface CollegeCardProps {
  college: College;
  onViewDetails: (college: College) => void;
  onApply: (college: College) => void;
}

export default function CollegeCard({ college, onViewDetails, onApply }: CollegeCardProps) {
  return (
    <Card className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      <div className="w-full h-48 bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
        {college.logoUrl ? (
          <img 
            src={college.logoUrl} 
            alt={`${college.name} logo`} 
            className="w-full h-full object-cover" 
          />
        ) : (
          <div className="text-white text-2xl font-bold">
            {college.name.charAt(0)}
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h4 className="font-semibold text-gray-900 mb-2">{college.name}</h4>
        <p className="text-gray-600 text-sm mb-2 flex items-center">
          <MapPin className="h-4 w-4 mr-1" />
          {college.city}, {college.state}
        </p>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-600 ml-1">
              {college.rating || '0.0'} ({college.totalStudents || 0} students)
            </span>
          </div>
          {college.fees && (
            <span className="text-primary font-semibold">
              ₹{parseFloat(college.fees).toLocaleString()}/year
            </span>
          )}
        </div>
        {college.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {college.description}
          </p>
        )}
        <div className="flex gap-2">
          <Button 
            className="flex-1" 
            onClick={() => onViewDetails(college)}
          >
            View Details
          </Button>
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => onApply(college)}
          >
            Apply Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
