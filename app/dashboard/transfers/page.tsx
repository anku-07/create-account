import DashboardWrapper from "@/components/common-layouts/DashboardWrapper";
import TransactionPage from "@/components/TransactionUIComponents/TransactionPage";

export default function TransfersPage() {
  return (
    <DashboardWrapper>
      <TransactionPage type="transfer" />
    </DashboardWrapper>
  );
}
