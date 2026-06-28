import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  Target,
  Calculator
} from "lucide-react";
import { Wallet } from "lucide-react";

export const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Accounts", url: "/accounts", icon: Wallet },
  { title: "Transactions", url: "/transactions", icon: ArrowLeftRight },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Calculators", url: "/calculators", icon: Calculator },
  // { title: "Budgets", url: "/budgets", icon: Target },
  // { title: "Savings Goals", url: "/savings", icon: PiggyBank },
];
