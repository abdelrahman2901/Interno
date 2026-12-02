import { Link } from "react-router-dom";
import { getAvatarUrl } from "../../../Core/config";
import {
  AuthUserDetailsDTO,
  RolesEnum,
} from "../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";

interface UserMenuProps {
  user: AuthUserDetailsDTO;
  onSignOut: () => void;
  isDropdownOpen: boolean;
  onToggleDropdown: () => void;
  onNavigate?: () => void;
}

export default function UserMenu({
  user,
  onSignOut,
  isDropdownOpen,
  onToggleDropdown,
  onNavigate,
}: UserMenuProps) {
  return (
    <div className="dropdown">
      <div className="user-profile">
        <img src={getAvatarUrl(user.personName ?? "")} alt="User Avatar" />
        <span className="nav-link dropdown-trigger" onClick={onToggleDropdown}>
          {user.personName} <span className="arrow">▾</span>
        </span>
      </div>

      <div className={`Nav-dropdown-menu ${isDropdownOpen ? "show" : ""}`}>
        <div className="nav-dropdown-item">
          <Link
            to={"/Home/ManageAccount"}
            className="nav-dropdown-link"
            onClick={onNavigate}
          >
            <span className="icon">✦</span> Manage Account
          </Link>
        </div>
        {user.roles?.includes(RolesEnum.Admin) && (
          <div className="nav-dropdown-item">
            <Link
              to={"/Home/Admin-DashBoard"}
              className="nav-dropdown-link"
              onClick={onNavigate}
            >
              <span className="icon">✦</span> Admin Dashboard
            </Link>
          </div>
        )}
        <div
          className="nav-dropdown-item bg-none"
         >
          <button className="auth-btn register-btn" onClick={onSignOut}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
