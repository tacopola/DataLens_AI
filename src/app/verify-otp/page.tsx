import { Suspense } from "react";
import VerifyOtpForm from "./VerifyOtpForm";

interface PageProps {
  searchParams: { email?: string };
}

export default function Page({ searchParams }: PageProps) {
  const email = searchParams?.email;
  if (!email) return <div>Email is required</div>;

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyOtpForm email={email} />
    </Suspense>
  );
}
