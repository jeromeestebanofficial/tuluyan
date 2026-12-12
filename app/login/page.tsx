import type { Metadata } from "next";
import { AccountEntry, type EntryProps } from "../../components/account-entry";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default function LoginPage(props: EntryProps) {
  return <AccountEntry {...props} signup={false} />;
}
