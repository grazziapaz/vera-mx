import { PhoneFrame } from "@/components/phone-frame";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PhoneFrame who="priya">{children}</PhoneFrame>;
}
