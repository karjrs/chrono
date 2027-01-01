import type { QueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { PLANS_KEY, SET_PLAN_KEY } from "./consts";
import type { Plan } from "./types";

export const setPlanMutationDefaults = (queryClient: QueryClient) =>
  queryClient.setMutationDefaults(SET_PLAN_KEY, {
    scope: { id: PLANS_KEY },
    mutationFn: (plan: Plan) =>
      api<Plan>("/plans", { method: "PUT", body: JSON.stringify(plan) }),
    onMutate: async (plan: Plan) => {
      await queryClient.cancelQueries({ queryKey: [PLANS_KEY] });
      const previous = queryClient.getQueryData<Plan[]>([PLANS_KEY]);
      if (previous) {
        // A second change on the same day overwrites the first.
        queryClient.setQueryData(
          [PLANS_KEY],
          [
            ...previous.filter(
              (other) =>
                other.category !== plan.category || other.from !== plan.from,
            ),
            plan,
          ],
        );
      }
      return { previous };
    },
    onError: (_error, _plan, context) => {
      const { previous } = (context ?? {}) as { previous?: Plan[] };
      if (previous) queryClient.setQueryData([PLANS_KEY], previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [PLANS_KEY] }),
  });
