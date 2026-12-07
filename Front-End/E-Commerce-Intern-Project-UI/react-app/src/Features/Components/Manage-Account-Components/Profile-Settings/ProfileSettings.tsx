import { useState } from "react";
import {
  InternoMicroserviceClient,
  UpdateUserCommand,
} from "../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../Core/Shared/API-URL";
import { useAuth } from "../../../../Core/Services/AuthServices/AuthProvider";
import { getApiErrorMessage } from "../../../../Core/Shared/getApiErrorMessage";
import {
  normalizeEgyptianPhone,
  validateProfileFields,
  type AuthFieldErrors,
} from "../../../../Core/Shared/authValidation";
import "./ProfileSettings.css";

export default function AccountProfileSettings() {
  const { user, refreshUser } = useAuth();
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [message, setMessage] = useState<{
    message: string;
    isSuccess: boolean;
  }>();
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [isPending, setIsPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const userName = (form.get("userName") as string) ?? "";
    const email = (form.get("email") as string) ?? "";
    const phoneNumber = (form.get("phoneNumber") as string) ?? "";

    const errors = validateProfileFields({ userName, email, phoneNumber });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setMessage(undefined);
      return;
    }

    const updateRequest = new UpdateUserCommand({
      personName: userName.trim(),
      email: email.trim(),
      phoneNumber: normalizeEgyptianPhone(phoneNumber),
    });

    setIsPending(true);
    try {
      const response = await Client.updateUser(updateRequest);
      if (response.isSuccess) {
        refreshUser();
        setMessage({ message: "Update Done Successfuly", isSuccess: true });
        return;
      }
      setMessage({
        message: getApiErrorMessage({
          statusCode: response.statusCode,
          errorMessage: response.errorMessage || "Something went wrong",
        }),
        isSuccess: false,
      });
    } catch (err) {
      setMessage({ message: getApiErrorMessage(err), isSuccess: false });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      <h2 className="section-title">Profile Settings</h2>

      <form className="account-form" onSubmit={onSubmit} noValidate>
        <div className="form-row">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="userName"
              defaultValue={user?.personName}
            />
            <span className="error">{fieldErrors.userName ?? ""}</span>
          </div>
        </div>

        <div className="form-group">
          <label>Email Address</label>
          <input type="email" name="email" defaultValue={user?.email} />
          <span className="error">{fieldErrors.email ?? ""}</span>
        </div>

        <div className="form-group">
          <label>Phone Number</label>
          <input
            type="tel"
            name="phoneNumber"
            placeholder="01012345678 or +201012345678"
            defaultValue={user?.phoneNumber}
          />
          <small className="form-hint">
            Egyptian mobile: 010 / 011 / 012 / 015
          </small>
          <span className="error">{fieldErrors.phoneNumber ?? ""}</span>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isPending}>
            {isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
        <span
          className={"message " + (message?.isSuccess ? "success" : "error")}
        >
          {message?.message}
        </span>
      </form>
    </>
  );
}
