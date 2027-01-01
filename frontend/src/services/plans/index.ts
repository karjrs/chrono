import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { PLANS_KEY } from "./consts";
import type { Plan } from "./types";

export const usePlans = () =>
  useQuery({ queryKey: [PLANS_KEY], queryFn: () => api<Plan[]>("/plans") });
