import { redirect } from "next/navigation";

// Dit is een server component!
export default function Home() {
  redirect("/login");
}