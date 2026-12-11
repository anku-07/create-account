import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addBeneficiary, listBeneficiaries, removeBeneficiary, type Beneficiary } from "@/api/services/beneficiary.service";

export function useBeneficiaries(userKey?: string) {
  const client = useQueryClient();
  const queryKey = ["beneficiaries", userKey] as const;
  const list = useQuery({
    queryKey,
    queryFn: ({ signal }) => listBeneficiaries(signal),
    enabled: Boolean(userKey),
    staleTime: Infinity,
    retry: false,
  });

  async function updateList(update: (items: Beneficiary[]) => Beneficiary[]) {
    const filter = { queryKey, exact: true };
    await client.cancelQueries(filter);
    client.setQueriesData<Beneficiary[]>(filter, (current) => update(current ?? []));
    await client.invalidateQueries(filter);
  }

  const add = useMutation({
    mutationFn: addBeneficiary,
    retry: false,
    onSuccess: (added) => updateList((items) => [added, ...items.filter((item) => item.id !== added.id)]),
  });
  const remove = useMutation({
    mutationFn: removeBeneficiary,
    retry: false,
    onSuccess: (_, id) => updateList((items) => items.filter((item) => item.id !== id)),
  });

  return { list, add, remove };
}
