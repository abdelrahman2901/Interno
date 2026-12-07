import { Link, useNavigate } from "react-router-dom";
import "../Shared/Shared.css";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  InternoMicroserviceClient,
  RegisterUserCommand,
} from "../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../../Core/Shared/getApiErrorMessage";
import { useAuth } from "../../../../Core/Services/AuthServices/AuthProvider";
import {
  normalizeEgyptianPhone,
  validateRegisterFields,
  type AuthFieldErrors,
} from "../../../../Core/Shared/authValidation";

export default function RegisterPage() {
  const { refreshUser } = useAuth();
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [request, setRegisterRequest] = useState<RegisterUserCommand>(
    new RegisterUserCommand(),
  );
  const navigator = useNavigate();
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [apiError, setApiError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function patchRequest(partial: Partial<RegisterUserCommand>) {
    setRegisterRequest(
      (prev) =>
        new RegisterUserCommand({
          ...prev,
          ...partial,
        }),
    );
  }

  async function onRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsFormSubmitted(true);
    setApiError("");

    const errors = validateRegisterFields({
      userName: request.userName,
      email: request.email,
      phoneNumber: request.phoneNumber,
      password: request.password,
      confirmPassword: request.confirmPassword,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = new RegisterUserCommand({
      ...request,
      userName: request.userName?.trim(),
      email: request.email?.trim(),
      phoneNumber: normalizeEgyptianPhone(request.phoneNumber ?? ""),
      password: request.password,
      confirmPassword: request.confirmPassword,
    });

    setIsPending(true);
    try {
      const registerResponse = await Client.registerUser(payload);
      if (registerResponse.isSuccess) {
        localStorage.setItem("Token", registerResponse.data?.token!);
        localStorage.setItem(
          "RefreshToken",
          registerResponse.data?.refreshToken!,
        );
        localStorage.removeItem("isRedirected");
        refreshUser();
        navigator("/Home");
        return;
      }

      setApiError(
        getApiErrorMessage({
          statusCode: registerResponse.statusCode,
          errorMessage: registerResponse.errorMessage || "Invalid Data",
        }),
      );
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="auth-container">
        <div className="auth-image">
          <img
            src="https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=800&q=80"
            alt="Fashion"
          />
          <div className="image-overlay">
            <h2>Join Interno</h2>
            <p>Create an account and enjoy exclusive benefits</p>
            <ul className="benefits-list">
              <li>✓ Exclusive member discounts</li>
              <li>✓ Early access to new collections</li>
              <li>✓ Free shipping on first order</li>
              <li>✓ Birthday rewards</li>
            </ul>
          </div>
        </div>

        <div className="auth-form-wrapper">
          <div className="auth-form-container">
            <div className="auth-header">
              <h1>Create Account</h1>
              <p>Join us and start your shopping journey</p>
            </div>

            <form className="auth-form" onSubmit={onRegister} noValidate>
              <div className="form-group">
                <label>User Name</label>
                <input
                  type="text"
                  name="UserName"
                  onChange={(e) => patchRequest({ userName: e.currentTarget.value })}
                  placeholder="John Alex"
                />
                <span className="error">
                  {isFormSubmitted ? fieldErrors.userName ?? "" : ""}
                </span>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="Email"
                  onChange={(e) => patchRequest({ email: e.currentTarget.value })}
                  placeholder="you@example.com"
                />
                <span className="error">
                  {isFormSubmitted ? fieldErrors.email ?? "" : ""}
                </span>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="PhoneNumber"
                  onChange={(e) =>
                    patchRequest({ phoneNumber: e.currentTarget.value })
                  }
                  placeholder="01012345678 or +201012345678"
                />
                <small className="form-hint">
                  Egyptian mobile: 010 / 011 / 012 / 015
                </small>
                <span className="error">
                  {isFormSubmitted ? fieldErrors.phoneNumber ?? "" : ""}
                </span>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="Password"
                    onChange={(e) =>
                      patchRequest({ password: e.currentTarget.value })
                    }
                    placeholder="Minimum 5 characters"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((open) => !open)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <small className="form-hint">
                  Must be at least 5 characters long
                </small>
                <span className="error">
                  {isFormSubmitted ? fieldErrors.password ?? "" : ""}
                </span>
              </div>

              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="ConfirmPassword"
                  onChange={(e) =>
                    patchRequest({ confirmPassword: e.currentTarget.value })
                  }
                  placeholder="Re-enter password"
                />
                <span className="error">
                  {isFormSubmitted ? fieldErrors.confirmPassword ?? "" : ""}
                </span>
              </div>

              {apiError && <span className="error">{apiError}</span>}
              <button
                type="submit"
                className="btn-submit"
                disabled={isPending}
              >
                {isPending ? "Creating Account..." : "Create Account"}
              </button>

              <div className="auth-footer">
                Already have an account? <Link to="/Home/Login">Sign in</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
