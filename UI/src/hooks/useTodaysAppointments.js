import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "./queries/queryKeys";
import { todaysAppointment } from "../api/backend";

export function useTodaysAppointments(scope = "today") {
  return useQuery({
    queryKey: [...queryKeys.todaysAppointments, scope],
    queryFn: async () => {
      const response = await todaysAppointment(scope === "all" ? { scope: "all" } : {});
      return {
        doctor: response.data.doctor,
        patients: response.data.patients || [],
      };
    },
    staleTime: 5 * 1000,
  });
}
