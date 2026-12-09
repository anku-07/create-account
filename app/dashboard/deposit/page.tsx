import DashboardWrapper from "@/components/common-layouts/DashboardWrapper";
import TransactionPage from "@/components/TransactionUIComponents/TransactionPage";

export default function DepositPage() {
  return (
    <DashboardWrapper>
      <TransactionPage type="deposit" />
    </DashboardWrapper>
  );
}
