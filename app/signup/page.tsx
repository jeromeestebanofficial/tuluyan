import type { Metadata } from "next";
import { AccountEntry, type EntryProps } from "../../components/account-entry";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false },
};

export default function SignupPage(props: EntryProps) {
  return <AccountEntry {...props} signup />;
}
