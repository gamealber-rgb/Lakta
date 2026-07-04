import { RoleRoute } from './RoleRoute';

/** Requires admin role only */
export const AdminRoute: React.FC = () => <RoleRoute allowedRoles={['admin']} />;
