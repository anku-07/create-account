import DashboardWrapper from "@/components/common-layouts/DashboardWrapper";
import TransactionHistory from "@/components/TransactionUIComponents/TransactionHistory";

export default function TransactionsPage() {
  return (
    <DashboardWrapper>
      <TransactionHistory />
    </DashboardWrapper>
  );
}
