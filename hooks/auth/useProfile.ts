import { userProfile } from "@/api/services/auth.service";
import { useQuery } from "@tanstack/react-query";

export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: userProfile,
    retry: false,
  });
};
