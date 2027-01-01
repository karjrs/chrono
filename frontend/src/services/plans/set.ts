import { useMutation } from "@tanstack/react-query";
import { SET_PLAN_KEY } from "./consts";
import type { Plan } from "./types";

export const useSetPlan = () =>
  useMutation<Plan, Error, Plan>({ mutationKey: SET_PLAN_KEY });
