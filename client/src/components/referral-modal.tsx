import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { insertReferralSchema } from "@shared/schema";
import type { College } from "@shared/schema";

const referralFormSchema = insertReferralSchema.extend({
  referredUserEmail: z.string().email("Please enter a valid email address"),
});

interface ReferralModalProps {
  college: College | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ReferralModal({ college, isOpen, onClose }: ReferralModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof referralFormSchema>>({
    resolver: zodResolver(referralFormSchema),
    defaultValues: {
      collegeId: college?.id || "",
      referredUserEmail: "",
      amount: "500",
    },
  });

  const submitReferralMutation = useMutation({
    mutationFn: async (data: z.infer<typeof referralFormSchema>) => {
      // In a real app, we'd need to handle user lookup by email
      // For demo purposes, we'll create a referral with a placeholder referred ID
      const referralData = {
        collegeId: data.collegeId,
        referredId: "demo-user-" + Math.random().toString(36).substr(2, 9),
        amount: data.amount,
        status: "pending" as const,
      };
      return await apiRequest('POST', '/api/referrals', referralData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Referral created successfully! You'll earn commission when they apply.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      onClose();
      form.reset();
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
        description: "Failed to create referral. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof referralFormSchema>) => {
    submitReferralMutation.mutate(data);
  };

  if (!college) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Refer a Friend to {college.name}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* College Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">{college.name}</h4>
              <p className="text-sm text-blue-700 mb-2">{college.city}, {college.state}</p>
              <p className="text-sm text-blue-600">
                💰 Earn ₹500 commission when your friend applies successfully!
              </p>
            </div>

            {/* Friend's Email */}
            <FormField
              control={form.control}
              name="referredUserEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Friend's Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="friend@example.com"
                      type="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Commission Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commission Amount (₹)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="500"
                      type="number"
                      min="100"
                      max="5000"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">How it works:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Your friend receives an email invitation</li>
                <li>• They apply to the college through your referral link</li>
                <li>• You earn commission when their application is approved</li>
                <li>• Payment is processed within 7-14 business days</li>
              </ul>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitReferralMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {submitReferralMutation.isPending ? "Creating..." : "Send Referral"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}