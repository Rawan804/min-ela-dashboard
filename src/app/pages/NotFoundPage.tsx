import { Navigate } from "react-router-dom";
import { paths } from "@/app/navigation";

export default function NotFoundPage() {
  return <Navigate to={paths.root} replace />;
}
