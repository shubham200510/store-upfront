// Compatibility entry for the former standalone page. The public route is /privacy-policy.
import { Navigate } from 'react-router-dom';

export default function PrivacyPage() {
  return <Navigate replace to="/privacy-policy" />;
}
